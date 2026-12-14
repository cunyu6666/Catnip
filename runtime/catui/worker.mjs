import { randomUUID } from "node:crypto";
import { access, copyFile, lstat, mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const port = process.parentPort;
const send = (message) => (port ? port.postMessage(message) : process.send(message));
const pending = new Map();
const steering = [];
let session;
let cancelled = false;
let started = false;

function request(kind, params) {
  if (cancelled) return Promise.reject(new Error("Cancelled"));
  const id = randomUUID();
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    send({ kind, id, params });
  });
}

function receive(message) {
  if (message.kind === "start" && !started) {
    started = true;
    run(message).then(
      (result) => send({ kind: "finished", ...result }),
      () => send({ kind: "finished", reason: "error" }),
    );
  } else if (message.kind === "abort") {
    cancelled = true;
    for (const call of pending.values()) call.reject(new Error("Cancelled"));
    pending.clear();
    void session?.abort();
  } else if (message.kind === "respond") {
    const call = pending.get(message.id);
    pending.delete(message.id);
    if (message.failed) call?.reject(new Error("Request failed"));
    else call?.resolve(message.value);
  } else if (message.kind === "steer" && !cancelled) {
    if (!session) steering.push(message);
    else void session.steer(message.text, message.images).catch(() => send({ kind: "finished", reason: "error" }));
  }
}

function hostTool(namespace, tool) {
  const name = `${namespace}__${tool.name}`;
  return {
    name,
    label: tool.name,
    description: tool.description || tool.name,
    parameters: tool.inputSchema,
    async execute(callId, args) {
      const answer = await request("tool", { namespace, tool: tool.name, arguments: args, callId });
      const content = answer.contentItems.flatMap((item) => {
        if (item.type === "inputText") return [{ type: "text", text: item.text }];
        const match = /^data:(image\/[\w+.-]+);base64,(.+)$/u.exec(item.imageUrl);
        return match ? [{ type: "image", mimeType: match[1], data: match[2] }] : [];
      });
      if (!answer.success) throw new Error(content[0]?.text || "Tool failed");
      return { content, details: {} };
    },
  };
}

async function openManager(SessionManager, options, agentCtx) {
  if (options.probe || options.ephemeral) return { manager: SessionManager.inMemory(options.cwd, agentCtx) };
  const dir = join(agentCtx.path, options.threadId);
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const file = join(dir, "session.jsonl");
  const draft = join(dir, "turn.jsonl");
  await rm(draft, { force: true });
  if (options.resume) {
    if (!(await lstat(file)).isFile()) throw new Error("Missing session");
    await copyFile(file, draft);
    const manager = SessionManager.open(draft, dir, agentCtx);
    if (manager.getCwd() !== options.cwd) throw new Error("Workspace changed");
    return { manager, file, draft };
  }
  const manager = SessionManager.create(options.cwd, dir, agentCtx);
  manager.setSessionFile(draft);
  return { manager, file, draft };
}

async function checkPath(path) {
  if (!(await request("workspace", { path }))) throw new Error("Outside workspace");
}

const workspaceRead = {
  async access(path) {
    await checkPath(path);
    await access(path);
  },
  async readFile(path) {
    await checkPath(path);
    return readFile(path);
  },
};
const workspaceWrite = {
  async mkdir(path) {
    await checkPath(path);
    await mkdir(path, { recursive: true });
  },
  async writeFile(path, content) {
    await checkPath(path);
    await writeFile(path, content);
  },
};
const workspaceTools = {
  read: { operations: workspaceRead },
  write: { beforeWrite: checkPath, operations: workspaceWrite },
  edit: { beforeWrite: checkPath, operations: { ...workspaceRead, writeFile: workspaceWrite.writeFile } },
};

async function run(options) {
  const { connection, cwd, agentDir, agentId, instructions, namespaces, fullAccess, askFirst, prompt } = options;
  const [
    { createAgentSession, createCodingTools, silentLogger },
    { AuthStorage, SettingsManager, DefaultResourceLoader },
    { ModelRegistry },
    { SessionManager },
  ] = await Promise.all([
    import("catui-agent"),
    import("catui-agent/config"),
    import("catui-agent/models"),
    import("catui-agent/session"),
  ]);
  const agentCtx = { id: agentId, path: agentDir };
  const settingsManager = SettingsManager.inMemory();
  const resourceLoader = new DefaultResourceLoader({
    cwd,
    agentCtx,
    agentDir,
    settingsManager,
    systemPrompt: instructions || "You are a Catnip assistant.",
    noExtensions: true,
    noSkills: true,
    noThemes: true,
    noPromptTemplates: true,
    agentsFilesOverride: () => ({ agentsFiles: [] }),
    appendSystemPromptOverride: () => [],
  });
  await resourceLoader.reload();
  const authStorage = AuthStorage.inMemory();
  const model = {
    id: connection.model,
    name: connection.model,
    baseUrl: connection.baseUrl,
    api: "openai-completions",
    provider: "catnip-byok",
    reasoning: false,
    input: ["text", "image"],
    cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
    contextWindow: 32768,
    maxTokens: 4096,
  };
  authStorage.setRuntimeApiKey(model.provider, connection.apiKey);
  const modelRegistry = new ModelRegistry(authStorage, join(agentDir, "models.json"));
  const customTools = namespaces.flatMap((group) => group.tools.map((tool) => hostTool(group.name, tool)));
  const tools =
    fullAccess || options.workspaceOnly
      ? createCodingTools(cwd, options.workspaceOnly ? workspaceTools : undefined)
      : [];
  const active = fullAccess ? tools : tools.filter((tool) => ["read", "write", "edit"].includes(tool.name));
  const allowedTools = [...active, ...customTools].map((tool) => tool.name);
  const { manager: sessionManager, file, draft } = await openManager(SessionManager, options, agentCtx);
  try {
    if (cancelled) return { reason: "aborted" };
    const created = await createAgentSession({
      cwd,
      agentDir,
      agentCtx,
      sessionManager,
      authStorage,
      modelRegistry,
      model,
      settingsManager,
      resourceLoader,
      tools: active,
      baseToolsOverride: Object.fromEntries(active.map((tool) => [tool.name, tool])),
      customTools,
      allowedTools,
      enableMCP: false,
      enableSubAgentTools: false,
      logger: silentLogger,
      async canUseTool({ toolCallId, toolName, input }) {
        if (cancelled || !allowedTools.includes(toolName)) return { decision: "deny" };
        if (customTools.some((tool) => tool.name === toolName)) return { decision: "allow" };
        if (options.workspaceOnly) {
          const allowed = await request("workspace", { path: input.path }).catch(() => false);
          return { decision: allowed && !cancelled ? "allow" : "deny" };
        }
        if (!askFirst || toolName === "read") return { decision: "allow" };
        const accepted = await request("approval", { toolCallId, toolName, input }).catch(() => false);
        return { decision: accepted && !cancelled ? "allow" : "deny" };
      },
    });
    session = created.session;
    session.setActiveToolsByName(allowedTools);
    session.setAutoRetryEnabled(false);
    let reason = "error";
    let status;
    const unsubscribe = session.subscribe((event) => {
      if (event.type === "agent_result") {
        reason = event.stopReason;
        status = /\b(400|401|403|404|408|429|5\d\d)\b/u.exec(event.errorMessage || "")?.[1];
      } else if (event.type === "auto_compaction_end" && event.result && !event.aborted) {
        session.setActiveToolsByName(allowedTools);
        send({ kind: "event", event: { type: "compacted" } });
      } else if (
        !options.probe &&
        ["message_update", "message_end", "tool_execution_start", "tool_execution_end"].includes(event.type)
      ) {
        if (event.type === "message_update") {
          const update = event.assistantMessageEvent;
          if (update.type === "text_delta" || update.type === "thinking_delta") {
            send({
              kind: "event",
              event: {
                type: event.type,
                update: { type: update.type, delta: update.delta, contentIndex: update.contentIndex },
              },
            });
          }
        } else if (event.type !== "message_end" || event.message.role === "assistant") {
          if (event.type === "message_end" && event.message.usage) {
            const { input, output, cacheRead, cacheWrite } = event.message.usage;
            send({
              kind: "event",
              event: {
                type: "usage",
                usage: {
                  inputTokens: input,
                  outputTokens: output,
                  cachedReadTokens: cacheRead,
                  cachedWriteTokens: cacheWrite,
                },
              },
            });
          }
          send({ kind: "event", event });
        }
      }
    });
    try {
      if (!cancelled) {
        const response = session.prompt(prompt.message, { images: prompt.images, expandPromptTemplates: false });
        await Promise.all([response, ...steering.map((message) => session.steer(message.text, message.images))]);
      }
    } finally {
      unsubscribe();
      session.dispose();
    }
    if (file && draft && !cancelled && reason === "stop") await rename(draft, file);
    return { reason: cancelled ? "aborted" : reason, status };
  } finally {
    if (draft) await rm(draft, { force: true });
  }
}

if (port) port.on("message", (message) => receive(message.data));
else process.on("message", receive);
