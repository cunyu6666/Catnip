import { fork } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import type { DynamicRecord } from "@openbot/contracts/runtime-values";
import { sourceText } from "@openbot/i18n/source";
import { registerSecretValue } from "@openbot/logging";
import { getString, isRecord } from "./protocol";

export interface CatuiConnection {
  baseUrl: string;
  apiKey: string;
  model: string;
  revision: number;
}

export interface CatuiProcess {
  send(message: DynamicRecord): void;
  kill(): void;
  onMessage(listener: (message: unknown) => void): void;
  onExit(listener: () => void): void;
}

interface CatuiHost {
  dataDir: string;
  spawn: () => CatuiProcess;
}

let host: CatuiHost = {
  dataDir: join(homedir(), ".catnip", "sessions"),
  spawn() {
    const child = fork(join(process.cwd(), "runtime/catui/worker.mjs"), [], {
      execPath: process.env.NODE || "node",
      execArgv: [],
      stdio: ["ignore", "ignore", "ignore", "ipc"],
    });
    return {
      send(message) {
        if (child.connected) child.send(message);
      },
      kill() {
        child.kill();
      },
      onMessage(listener) {
        child.on("message", listener);
      },
      onExit(listener) {
        child.once("error", listener);
        child.once("exit", listener);
      },
    };
  },
};

export function configureCatuiHost(options: CatuiHost) {
  host = options;
}

export function catuiHost() {
  return host;
}

let connection: CatuiConnection | null = null;
const listeners = new Set<() => void>();
export function getCatuiConnection() {
  return connection;
}

export function setCatuiConnection(value: CatuiConnection | null) {
  if (value) registerSecretValue(value.apiKey, { allowShort: true });
  connection = value;
  for (const listener of listeners) listener();
}

export function onCatuiConnectionChange(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

export function catuiFailure(baseUrl: string, status: string | null) {
  const host = new URL(baseUrl).host;
  if (status === "401" || status === "403") return sourceText("error.provider.discoveryRefused", { host });
  if (status) return sourceText("error.provider.discoveryHttp", { host, status });
  return sourceText("error.provider.stoppedBeforeStart", { provider: "Catui" });
}

export class CatuiProbeError extends Error {}

export async function testCatuiConnection(value: CatuiConnection): Promise<void> {
  const child = host.spawn();
  try {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(
        () =>
          reject(
            new CatuiProbeError(sourceText("error.provider.discoveryTimeout", { host: new URL(value.baseUrl).host })),
          ),
        30000,
      );
      child.onExit(() => {
        clearTimeout(timer);
        reject(new Error(sourceText("error.provider.stoppedBeforeStart", { provider: "Catui" })));
      });
      child.onMessage((message) => {
        if (!isRecord(message) || message.kind !== "finished") return;
        clearTimeout(timer);
        if (message.reason === "stop") resolve();
        else reject(new CatuiProbeError(catuiFailure(value.baseUrl, getString(message, "status"))));
      });
      child.send({
        kind: "start",
        probe: true,
        connection: value,
        agentId: "probe",
        agentDir: join(host.dataDir, "probe"),
        cwd: host.dataDir,
        namespaces: [],
        prompt: { message: "Reply with OK." },
      });
    });
  } finally {
    child.kill();
  }
}
