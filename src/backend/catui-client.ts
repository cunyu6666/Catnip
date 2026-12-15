import { createHash, randomUUID } from "node:crypto";
import { EventEmitter } from "node:events";
import { lstat, open } from "node:fs/promises";
import { join, resolve } from "node:path";
import type { DynamicRecord } from "@openbot/contracts/runtime-values";
import { sourceText } from "@openbot/i18n/source";
import { redactText } from "@openbot/logging";
import { Effect } from "effect";
import { TurnContext } from "./agent/turn-context";
import { linkSafeRealPaths } from "./agent/workspace-sandbox";
import {
  type AgentClient,
  type DiagnosticOrigin,
  MissingCatuiSessionError,
  ProviderSessionBusyError,
} from "./agent-client";
import { type CatuiProcess, catuiFailure, catuiHost, getCatuiConnection } from "./catui-connection";
import { runCauseEffect } from "./effect-boundary";
import { isPathInside } from "./path-containment";
import { PendingServerRequests } from "./pending-server-requests";
import { piMessageItems, piPrompt, piText } from "./pi-messages";
import {
  type AppServerNotification,
  type AppServerRequest,
  getArray,
  getRecord,
  getString,
  isRecord,
  type RequestId,
  type ResponseDecoder,
  type RpcError,
} from "./protocol";
import { providerCall, requiredString } from "./provider-client-effects";

interface CatuiThread {
  id: string;
  agentId: string;
  agentDir: string;
  cwd: string;
  instructions: string;
  namespaces: unknown[];
  fullAccess: boolean;
  workspaceOnly: boolean;
  roots: string[];
  excluded: string[];
  writeAreas: string[];
  ephemeral: boolean;
  resume: boolean;
  askFirst: boolean;
  turn?: CatuiTurn;
}

interface CatuiTurn {
  id: string;
  child: CatuiProcess;
  abort: AbortController;
  baseUrl: string;
  messageIndex: number;
  started: Set<string>;
  deadline: NodeJS.Timeout;
}

interface ClientEvents {
  notification: [AppServerNotification];
  request: [AppServerRequest];
  diagnostic: [string, DiagnosticOrigin?];
  exit: [Error];
}

async function validSession(agentDir: string, id: string, cwd: string) {
  const path = join(agentDir, id, "session.jsonl");
  if (!(await lstat(path)).isFile()) return false;
  const file = await open(path, "r");
  try {
    const header = Buffer.alloc(65536);
    const { bytesRead } = await file.read(header);
    const line = header.subarray(0, bytesRead).toString().split("\n")[0];
    if (!line) return false;
    const entry = JSON.parse(line);
    return isRecord(entry) && entry.type === "session" && entry.cwd === cwd;
  } finally {
    await file.close();
  }
}

async function allowedPath(thread: CatuiThread, path: string | null) {
  if (!thread.workspaceOnly || !path || path.startsWith("~") || path.startsWith("@")) return false;
  const target = resolve(thread.cwd, path);
  const inside = (root: string) => isPathInside(root, target);
  if (!thread.roots.some(inside) || thread.excluded.some(inside)) return false;
  const [real] = await runCauseEffect(linkSafeRealPaths([target], thread.writeAreas));
  return real === target;
}

export function createCatuiClient(): AgentClient {
  return new CatuiClient();
}

class CatuiClient extends EventEmitter<ClientEvents> implements AgentClient {
  readonly provider = "catui";
  readonly turnContext = true;
  readonly contextCompaction = "native";
  readonly #threads = new Map<string, CatuiThread>();
  readonly #context = new TurnContext();
  readonly #requests = new PendingServerRequests((request) => this.emit("request", request));
  running = false;

  start() {
    this.running = true;
  }

  stop() {
    return Effect.sync(() => {
      this.running = false;
      for (const thread of this.#threads.values()) this.#release(thread);
    });
  }

  imageInput() {
    return true;
  }

  threadOpen(id: string) {
    return this.#threads.has(id);
  }
  runsTurn(id: string, turnId: string) {
    return this.#threads.get(id)?.turn?.id === turnId;
  }

  releaseThread(id: string) {
    return Effect.sync(() => {
      const thread = this.#threads.get(id);
      if (thread) this.#release(thread);
    });
  }

  #release(thread: CatuiThread) {
    if (thread.turn) this.#finish(thread, thread.turn, "interrupted");
    this.#context.forget(thread.id);
    this.#threads.delete(thread.id);
  }

  notify() {}
  respond(id: RequestId, result: unknown) {
    this.#requests.resolve(id, result);
  }
  respondError(id: RequestId, error: RpcError) {
    this.#requests.reject(id, error);
  }

  request<T>(method: string, params: unknown, decode: ResponseDecoder<T>) {
    return providerCall(async () => decode(await this.#dispatch(method, params)));
  }

  async #dispatch(method: string, params: unknown) {
    if (!this.running) throw new Error(sourceText("error.provider.stoppedBeforeStart", { provider: "Catui" }));
    const connection = getCatuiConnection();
    switch (method) {
      case "initialize":
        return {};
      case "account/read":
        return { account: connection ? { type: this.provider } : null, requiresOpenaiAuth: false };
      case "account/rateLimits/read":
        return { rateLimits: null, rateLimitsByLimitId: null };
      case "plugin/list":
        return { marketplaces: [] };
      case "model/list":
        return { data: connection ? [{ model: connection.model, displayName: connection.model }] : [] };
      case "thread/start":
      case "thread/resume":
        return this.#open(params, method === "thread/resume");
      case "thread/read":
        return { thread: { id: requiredString(params, "threadId"), turns: [] } };
      case "turn/start":
      case "turn/steer":
        return this.#startTurn(params, method === "turn/steer");
      case "turn/interrupt": {
        const thread = this.#threads.get(requiredString(params, "threadId"));
        const turn = thread?.turn;
        const target = getString(params, "turnId");
        if (thread && turn && (!target || target === turn.id)) {
          turn.abort.abort();
          turn.child.send({ kind: "abort" });
          clearTimeout(turn.deadline);
          turn.deadline = setTimeout(() => this.#finish(thread, turn, "interrupted"), 3000);
        }
        return {};
      }
      default:
        throw new Error(`Unsupported Catui method: ${method}`);
    }
  }

  async #open(params: unknown, resume: boolean) {
    const cwd = requiredString(params, "cwd");
    const agentId = createHash("sha256")
      .update(getString(params, "openbotAgentId") ?? cwd)
      .digest("hex");
    const agentDir = join(catuiHost().dataDir, agentId);
    const id = resume ? requiredString(params, "threadId") : randomUUID();
    if (!/^[a-f0-9-]{36}$/u.test(id)) throw new MissingCatuiSessionError();
    const current = this.#threads.get(id);
    if (current && (current.agentId !== agentId || current.cwd !== cwd)) throw new MissingCatuiSessionError();
    if (resume && !current && !(await validSession(agentDir, id, cwd).catch(() => false)))
      throw new MissingCatuiSessionError();
    if (this.#threads.get(id)?.turn) throw new ProviderSessionBusyError("Catui");
    this.#threads.set(id, {
      id,
      agentId,
      agentDir,
      cwd,
      instructions: [getString(params, "baseInstructions"), getString(params, "developerInstructions")]
        .filter(Boolean)
        .join("\n\n"),
      workspaceOnly: getString(params, "sandbox") === "workspace-write",
      roots: [cwd, ...getArray(params, "runtimeWorkspaceRoots").filter((value) => typeof value === "string")],
      excluded: getArray(params, "excludedFolders").filter((value) => typeof value === "string"),
      writeAreas: getArray(params, "writeAreas").filter((value) => typeof value === "string"),
      ephemeral: isRecord(params) && (params.ephemeral === true || params.persistSession === false),
      resume: this.#threads.get(id)?.resume ?? resume,
      namespaces: getArray(params, "dynamicTools"),
      fullAccess: getString(params, "sandbox") === "danger-full-access",
      askFirst: getString(params, "approvalPolicy") !== "on-request",
    });
    this.#context.set(id, params, resume);
    return { thread: { id } };
  }

  async #startTurn(params: unknown, steer: boolean) {
    const id = requiredString(params, "threadId");
    const prompt = await runCauseEffect(piPrompt(params));
    const thread = this.#threads.get(id);
    if (!thread) throw new MissingCatuiSessionError();
    if (steer) {
      if (!thread.turn || thread.turn.abort.signal.aborted)
        throw new Error(sourceText("error.provider.acpSessionStale", { provider: "Catui" }));
      thread.turn.child.send({ kind: "steer", text: prompt.message, images: prompt.images });
      return { turnId: thread.turn.id, turn: { id: thread.turn.id, status: "inProgress" } };
    }
    if (thread.turn) throw new ProviderSessionBusyError("Catui");
    const connection = getCatuiConnection();
    if (!connection) throw new Error(sourceText("error.provider.keyRequired"));
    const child = catuiHost().spawn();
    const turn: CatuiTurn = {
      id: getString(params, "clientTurnId") ?? getString(params, "clientUserMessageId") ?? randomUUID(),
      child,
      abort: new AbortController(),
      baseUrl: connection.baseUrl,
      messageIndex: 0,
      started: new Set(),
      deadline: setTimeout(
        () =>
          this.#finish(thread, turn, "failed", sourceText("error.provider.acpSettingsTimedOut", { provider: "Catui" })),
        300000,
      ),
    };
    thread.turn = turn;
    child.onExit(() => this.#finish(thread, turn, turn.abort.signal.aborted ? "interrupted" : "failed"));
    child.onMessage((message) => this.#receive(thread, turn, message));
    this.#context.noteStop(id, params);
    prompt.message = [...this.#context.take(id, false), prompt.message].join("\n\n");
    const response = { id: turn.id, status: "inProgress" };
    this.#notify(thread, "turn/started", { turn: response });
    try {
      const { agentId, agentDir, cwd, instructions, namespaces, fullAccess, askFirst } = thread;
      child.send({
        kind: "start",
        connection,
        agentId,
        agentDir,
        cwd,
        instructions,
        namespaces,
        fullAccess,
        askFirst,
        threadId: id,
        workspaceOnly: thread.workspaceOnly,
        ephemeral: thread.ephemeral,
        resume: thread.resume,
        prompt,
      });
    } catch {
      this.#finish(thread, turn, "failed");
    }
    return { turnId: turn.id, turn: response };
  }

  #notify(thread: CatuiThread, method: string, params: DynamicRecord) {
    this.emit("notification", { method, params: { threadId: thread.id, turnId: thread.turn?.id, ...params } });
  }

  #receive(thread: CatuiThread, turn: CatuiTurn, message: unknown) {
    if (thread.turn !== turn || !isRecord(message)) return;
    if (message.kind === "finished") {
      const status =
        turn.abort.signal.aborted || message.reason === "aborted"
          ? "interrupted"
          : message.reason === "stop"
            ? "completed"
            : "failed";
      this.#finish(thread, turn, status, catuiFailure(turn.baseUrl, getString(message, "status")));
      return;
    }
    if (turn.abort.signal.aborted) return;
    turn.deadline.refresh();
    if (message.kind === "workspace" && typeof message.id === "string") {
      void allowedPath(thread, getString(message.params, "path"))
        .catch(() => false)
        .then((value) => {
          if (thread.turn === turn && !turn.abort.signal.aborted)
            turn.child.send({ kind: "respond", id: message.id, value });
        });
    }
    if (message.kind === "event" && isRecord(message.event)) this.#event(thread, turn, message.event);
    if (
      (message.kind === "approval" || message.kind === "tool") &&
      isRecord(message.params) &&
      typeof message.id === "string"
    ) {
      void this.#call(thread, turn, message.id, message.kind, message.params);
    }
  }

  async #call(thread: CatuiThread, turn: CatuiTurn, id: string, kind: string, params: DynamicRecord) {
    const command = getString(params.input, "command");
    const method =
      kind === "tool"
        ? "item/tool/call"
        : command
          ? "item/commandExecution/requestApproval"
          : "item/fileChange/requestApproval";
    const body =
      kind === "tool"
        ? params
        : {
            itemId: params.toolCallId,
            cwd: thread.cwd,
            command,
            grantRoot: getString(params.input, "path"),
          };
    const call = this.#requests.call(method, { ...body, threadId: thread.id, turnId: turn.id }, turn.abort.signal);
    try {
      const result = await runCauseEffect(call);
      if (thread.turn !== turn || turn.abort.signal.aborted) return;
      const value = kind === "tool" ? result : getString(result, "decision") === "accept";
      turn.child.send({ kind: "respond", id, value });
    } catch {
      if (thread.turn === turn && !turn.abort.signal.aborted) turn.child.send({ kind: "respond", id, failed: true });
    }
  }

  #event(thread: CatuiThread, turn: CatuiTurn, event: DynamicRecord) {
    const prefix = `${turn.id}:message:${turn.messageIndex}`;
    if (event.type === "compacted") {
      this.#context.noteCompaction(thread.id);
      this.#notify(thread, "item/completed", { item: { type: "contextCompaction", id: `${prefix}:compaction` } });
    } else if (event.type === "usage") {
      this.#notify(thread, "openbot/usage", { promptId: prefix, usage: event.usage, modelRequests: 1 });
    } else if (event.type === "message_update") {
      const update = getRecord(event, "update");
      const text = update?.type === "text_delta";
      const itemId = prefix + (text ? ":text:" : ":thinking:") + (update?.contentIndex ?? 0);
      if (!turn.started.has(itemId)) {
        turn.started.add(itemId);
        this.#notify(thread, "item/started", {
          item: { id: itemId, type: text ? "agentMessage" : "reasoning", phase: "commentary", text: "" },
        });
      }
      this.#notify(thread, text ? "item/agentMessage/delta" : "item/reasoning/summaryTextDelta", {
        itemId,
        summaryIndex: 0,
        delta: redactText(getString(update, "delta") ?? ""),
      });
    } else if (event.type === "message_end") {
      turn.messageIndex++;
      for (const item of piMessageItems(event.message, prefix)) {
        if (item.type === "dynamicToolCall") continue;
        if (item.text) item.text = redactText(item.text);
        if (item.type === "reasoning" && item.text) item.summary = [item.text];
        this.#notify(thread, "item/completed", { item });
      }
    } else if (event.type === "tool_execution_start" || event.type === "tool_execution_end") {
      const done = event.type === "tool_execution_end";
      const item = {
        type: "dynamicToolCall",
        id: event.toolCallId,
        tool: event.toolName,
        arguments: event.args,
        status: done ? (event.isError ? "failed" : "completed") : "inProgress",
        contentItems: done
          ? [{ type: "inputText", text: redactText(piText(getRecord(event, "result")?.content)) }]
          : [],
      };
      this.#notify(thread, done ? "item/completed" : "item/started", { item });
    }
  }

  #finish(thread: CatuiThread, turn: CatuiTurn, status: string, failure?: string) {
    if (thread.turn !== turn) return;
    if (status === "completed") thread.resume = true;
    delete thread.turn;
    clearTimeout(turn.deadline);
    turn.abort.abort();
    turn.child.kill();
    if (status !== "completed") this.#context.resend(thread.id);
    if (status === "failed") {
      this.#notify(thread, "error", {
        turnId: turn.id,
        error: { message: failure ?? catuiFailure(turn.baseUrl, null) },
        willRetry: false,
      });
    }
    this.#notify(thread, "turn/completed", { turnId: turn.id, turn: { id: turn.id, status } });
  }
}
