import { strict as assert } from "node:assert";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdir, mkdtemp, readdir, readFile, rm, symlink } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect } from "effect";
import { createCatuiClient } from "../src/backend/catui-client";
import {
  catuiHost,
  configureCatuiHost,
  setCatuiConnection,
  testCatuiConnection,
} from "../src/backend/catui-connection";
import { decodeRecordResponse, getRecord, getString } from "../src/backend/protocol";

const root = await mkdtemp(join(tmpdir(), "catnip-sdk-"));
const cwd = join(root, "project");
const extra = join(root, "extra");
await mkdir(cwd);
await mkdir(extra);
await symlink(extra, join(cwd, "linked"), "junction");
configureCatuiHost({ ...catuiHost(), dataDir: join(root, "sessions") });
const server = createServer();
server.listen(0, "127.0.0.1");
await once(server, "listening");
const address = server.address();
if (!address || typeof address === "string") throw new Error("Missing server");
const connection = {
  baseUrl: `http://127.0.0.1:${address.port}/v1`,
  apiKey: randomUUID(),
  model: "first",
  revision: 1,
};
const originalKey = connection.apiKey;
let scenario = "test";
let requestCount = 0;
let toolCalls = 0;
let approved = false;
let previous = false;
let deltas = 0;
let usage = 0;
let completed = 0;
let compactions = 0;
const client = createCatuiClient();
client.start();
const request = (method: string, params: unknown) =>
  Effect.runPromise(client.request(method, params, decodeRecordResponse));
let threadId: string | null = null;
server.on("request", async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = JSON.parse(Buffer.concat(chunks).toString());
  assert.equal(req.url, "/v1/chat/completions");
  assert.ok(req.headers.authorization === `Bearer ${connection.apiKey}`);
  assert.equal(body.model, connection.model);
  requestCount++;
  const tools = body.tools?.map((tool: { function: { name: string } }) => tool.function.name) ?? [];
  assert.ok(!tools.some((name: string) => ["Agent", "Task", "SendMessage"].includes(name)));
  if (scenario.startsWith("test")) assert.equal(tools.length, 0);
  else if (scenario === "compact" && requestCount === 2) assert.equal(tools.length, 0);
  else assert.ok(body.messages[0].content.includes("Catnip integration"));
  if (scenario === "compact-next" || scenario === "compact-after") {
    const last = JSON.stringify(body.messages.at(-1));
    assert.equal(last.includes("Your context was summarized."), scenario === "compact-next");
    assert.ok(!tools.includes("bash") && tools.includes("write"));
  }
  if (scenario.startsWith("workspace")) {
    assert.ok(!tools.includes("bash") && tools.includes("write"));
  }
  if (scenario === "resume") previous = JSON.stringify(body.messages).includes("mock-history");
  if (scenario === "error" || scenario === "test-refused") {
    res.writeHead(401, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: { message: "Unauthorized", type: "authentication_error" } }));
    return;
  }
  if (scenario === "abort") {
    await request("turn/interrupt", { threadId });
    return;
  }
  res.writeHead(200, { "Content-Type": "text/event-stream" });
  const promptTokens = scenario === "compact" && requestCount === 1 ? 30500 : 23;
  function emit(delta: unknown, finish_reason: string | null = null) {
    res.write(
      "data: " +
        JSON.stringify({
          id: "chatcmpl-test",
          object: "chat.completion.chunk",
          created: 123,
          model: body.model,
          choices: [{ index: 0, delta, finish_reason }],
          ...(finish_reason
            ? { usage: { prompt_tokens: promptTokens, completion_tokens: 7, total_tokens: promptTokens + 7 } }
            : {}),
        }) +
        "\n\n",
    );
  }
  emit({ role: "assistant" });
  if (
    (["allow", "deny", "pending", "tool"].includes(scenario) || scenario.startsWith("workspace")) &&
    requestCount === 1
  ) {
    const name = scenario === "tool" ? "openbot__example" : "write";
    assert.ok(tools.includes(name), JSON.stringify(tools));
    const targets: Record<string, string> = {
      "workspace-link": join(cwd, "linked", scenario),
      "workspace-extra": join(extra, scenario),
      "workspace-outside": join(root, scenario),
    };
    const args = scenario === "tool" ? {} : { path: targets[scenario] ?? scenario, content: "ok" };
    emit({
      tool_calls: [
        { index: 0, type: "function", id: `call_${scenario}`, function: { name, arguments: JSON.stringify(args) } },
      ],
    });
    emit({}, "tool_calls");
  } else {
    emit({ content: "mock-" });
    emit({ content: "history" });
    emit({}, "stop");
  }
  res.end("data: [DONE]\n\n");
});
client.on("request", (call) => {
  if (call.method === "item/tool/call") {
    toolCalls++;
    client.respond(call.id, { success: true, contentItems: [{ type: "inputText", text: "ok" }] });
  } else {
    assert.equal(call.method, "item/fileChange/requestApproval");
    approved = true;
    if (scenario === "pending") void request("turn/interrupt", { threadId });
    else client.respond(call.id, { decision: scenario === "allow" ? "accept" : "decline" });
  }
});
client.on("notification", (notice) => {
  if (notice.method === "item/completed" && getString(getRecord(notice.params, "item"), "type") === "contextCompaction")
    compactions++;
  if (notice.method === "openbot/usage") {
    const tokens = getRecord(notice.params, "usage");
    if (tokens?.inputTokens === 23 && tokens.outputTokens === 7) usage++;
  }
  if (notice.method === "item/agentMessage/delta") deltas++;
  if (notice.method === "turn/completed") completed++;
});
const params = {
  cwd,
  developerInstructions: "Catnip integration",
  openbotAgentId: "example",
  sandbox: "danger-full-access",
  approvalPolicy: "untrusted",
  dynamicTools: [
    {
      name: "openbot",
      type: "namespace",
      tools: [{ name: "example", type: "function", inputSchema: { type: "object", properties: {} } }],
    },
  ],
};
try {
  await testCatuiConnection(connection);
  scenario = "test-refused";
  await assert.rejects(testCatuiConnection(connection), /refused the request/);
  setCatuiConnection({ ...connection });
  threadId = getString(getRecord(await request("thread/start", params), "thread"), "id");
  assert.ok(threadId);
  for (scenario of [
    "first",
    "resume",
    "allow",
    "deny",
    "tool",
    "pending",
    "error",
    "abort",
    "workspace",
    "workspace-excluded",
    "workspace-extra",
    "workspace-link",
    "workspace-outside",
    "compact",
    "compact-next",
    "compact-after",
  ]) {
    requestCount = 0;
    approved = false;
    if (scenario === "resume") {
      assert.ok(client.releaseThread);
      await Effect.runPromise(client.releaseThread(threadId));
      connection.model = "next";
      connection.apiKey = randomUUID();
      connection.revision++;
      setCatuiConnection({ ...connection });
      await request("thread/resume", { ...params, threadId });
    }
    if (scenario === "workspace") {
      assert.ok(client.releaseThread);
      await Effect.runPromise(client.releaseThread(threadId));
      await request("thread/resume", {
        ...params,
        threadId,
        sandbox: "workspace-write",
        approvalPolicy: "on-request",
        runtimeWorkspaceRoots: [cwd, extra],
        writeAreas: [cwd, extra],
        excludedFolders: [join(cwd, "workspace-excluded")],
      });
    }
    const finished = new Promise((resolve) => {
      client.on("notification", function listener(notice) {
        if (notice.method === "turn/completed") {
          client.off("notification", listener);
          resolve(getString(getRecord(notice.params, "turn"), "status"));
        }
      });
    });
    await request("turn/start", {
      threadId,
      input: [{ type: "text", text: scenario === "compact" ? "summary ".repeat(11000) : scenario }],
    });
    const status = await finished;
    process.stdout.write(`${scenario} ${status} ${requestCount} requests\n`);
    assert.equal(
      status,
      scenario === "error" ? "failed" : ["abort", "pending"].includes(scenario) ? "interrupted" : "completed",
    );
    if (scenario === "resume") assert.ok(previous);
    if (scenario.startsWith("workspace")) {
      assert.equal((await readdir(cwd)).includes(scenario), scenario === "workspace");
      assert.equal((await readdir(extra)).includes(scenario), scenario === "workspace-extra");
      assert.ok(!(await readdir(root)).includes(scenario));
      assert.equal(approved, false);
    }
    if (["allow", "deny", "pending"].includes(scenario)) {
      assert.ok(approved);
      assert.equal((await readdir(cwd)).includes(scenario), scenario === "allow");
    }
  }
  assert.equal(toolCalls, 1);
  assert.equal(completed, 16);
  assert.equal(compactions, 1);
  assert.ok(usage > 0);
  assert.ok(deltas >= 5);
  setCatuiConnection(null);
  await assert.rejects(request("turn/start", { threadId, input: [{ type: "text", text: "missing" }] }));
  for (const name of await readdir(root, { recursive: true })) {
    if (!name.endsWith(".jsonl")) continue;
    const data = await readFile(join(root, name), "utf8");
    assert.ok(!data.includes(originalKey) && !data.includes(connection.apiKey));
    assert.ok(!name.endsWith("turn.jsonl"));
  }
} finally {
  await Effect.runPromise(client.stop());
  server.closeAllConnections();
  server.close();
  await rm(root, { recursive: true, force: true });
}
