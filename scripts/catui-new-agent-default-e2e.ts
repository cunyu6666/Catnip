import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { agentProviderDescriptor, defaultProviderModel, PICKER_PROVIDERS } from "@openbot/contracts/ipc";
import { AgentStore } from "../src/backend/agent-store";
import { setCatuiConnection } from "../src/backend/catui-connection";
import { runCauseEffect } from "../src/backend/effect-boundary";
import { OpenBotDatabase } from "../src/backend/openbot-database";

const output = resolve(import.meta.dirname, "../.openbot-build/catui-new-agent-default-e2e");
await mkdir(output, { recursive: true });
const root = await mkdtemp(join(output, "run-"));
const catuiDefaultModel = defaultProviderModel("catui");
const checks: string[] = [];
let passed = false;

function openStore(path: string) {
  const database = new OpenBotDatabase(path);
  const store = new AgentStore(path, join(root, "home"), database);
  return { database, store };
}

try {
  assert.equal(agentProviderDescriptor("catui").reportsUsage, true);
  assert.ok(PICKER_PROVIDERS.includes("catui"));
  assert.ok(PICKER_PROVIDERS.includes("codex"));
  assert.ok(PICKER_PROVIDERS.length > 1);
  assert.notEqual(catuiDefaultModel, "gpt-6.3-astra");
  checks.push("Catui still reports usage and the provider list still has the other providers");

  const profile = join(root, "profile");
  const first = openStore(profile);
  try {
    await runCauseEffect(first.store.initialize());
    const plain = await runCauseEffect(
      first.store.createAgent({ name: "Plain", description: "", avatarSeed: "plain", avatarHue: null }),
    );
    assert.equal(plain.provider, "catui");
    assert.equal(plain.model, catuiDefaultModel);
    assert.equal(plain.reasoningEffort, "medium");
    assert.equal(plain.threadId, null);
    checks.push("A new agent with no Catui connection uses Catui and its default model");

    const saved = await runCauseEffect(
      first.store.updateAgent({
        agentId: plain.id,
        provider: "codex",
        model: "gpt-6.3-astra",
        reasoningEffort: "low",
      }),
    );
    const threadId = await runCauseEffect(first.store.ensureThreadId(saved.id));
    assert.equal(first.store.get(saved.id)?.provider, "codex");
    assert.equal(first.store.get(saved.id)?.model, "gpt-6.3-astra");
    assert.equal(first.store.get(saved.id)?.threadId, threadId);

    setCatuiConnection({
      baseUrl: "https://catui.example/v1",
      apiKey: "test-catui-key",
      model: "mercury-2",
      revision: 1,
    });
    const connected = await runCauseEffect(
      first.store.createAgent({ name: "Connected", description: "", avatarSeed: "connected", avatarHue: null }),
    );
    assert.equal(connected.provider, "catui");
    assert.equal(connected.model, "mercury-2");
    assert.equal(connected.reasoningEffort, "medium");
    assert.equal(first.store.get(saved.id)?.provider, "codex");
    assert.equal(first.store.get(saved.id)?.model, "gpt-6.3-astra");
    assert.equal(first.store.get(saved.id)?.threadId, threadId);
    checks.push("A new agent uses the shared Catui model and leaves the saved agent unchanged");

    const copy = await runCauseEffect(first.store.duplicateAgent(saved.id));
    assert.equal(copy.provider, "codex");
    assert.equal(copy.model, "gpt-6.3-astra");
    assert.equal(copy.reasoningEffort, "low");
    assert.equal(copy.threadId, null);
    assert.equal(first.store.get(saved.id)?.threadId, threadId);
    checks.push("A copy keeps the source provider, model and session");
  } finally {
    first.database.close();
  }

  setCatuiConnection({
    baseUrl: "https://catui.example/v1",
    apiKey: "test-catui-key",
    model: "other-model",
    revision: 2,
  });
  const second = openStore(profile);
  try {
    await runCauseEffect(second.store.initialize());
    const agents = second.store.list();
    const saved = agents.find((agent) => agent.name === "Plain");
    const connected = agents.find((agent) => agent.name === "Connected");
    assert.ok(saved);
    assert.equal(saved.provider, "codex");
    assert.equal(saved.model, "gpt-6.3-astra");
    assert.equal(saved.reasoningEffort, "low");
    assert.ok(saved.threadId);
    assert.ok(connected);
    assert.equal(connected.provider, "catui");
    assert.equal(connected.model, "mercury-2");
    assert.equal(connected.reasoningEffort, "medium");
    const again = await runCauseEffect(
      second.store.createAgent({ name: "Again", description: "", avatarSeed: "again", avatarHue: null }),
    );
    assert.equal(again.provider, "catui");
    assert.equal(again.model, "other-model");
    assert.equal(second.store.get(saved.id)?.provider, "codex");
    assert.equal(second.store.get(saved.id)?.model, "gpt-6.3-astra");
    assert.equal(second.store.get(saved.id)?.threadId, saved.threadId);
    checks.push("A restart keeps saved providers, models and sessions");
  } finally {
    second.database.close();
  }
  passed = true;
} finally {
  setCatuiConnection(null);
  await writeFile(join(output, "report.json"), `${JSON.stringify({ passed, checks, catuiDefaultModel }, null, 2)}\n`);
  await rm(root, { recursive: true, force: true });
}
