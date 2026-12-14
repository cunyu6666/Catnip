import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { CATUI_LIMITS, type CatuiSettings, type CatuiSettingsCommand, isAgentModel } from "@openbot/contracts/ipc";
import { sourceText } from "@openbot/i18n/source";
import { registerSecretValue } from "@openbot/logging";
import { Effect, Result, Schema, Semaphore } from "effect";
import { z } from "zod";
import { type CatuiConnection, CatuiProbeError } from "../backend/catui-connection";
import { isMissingFileError } from "../backend/file-errors";
import type { SecretCipher } from "./provider-credential-store";

const revision = z.number().int().nonnegative().safe();
const draft = z.object({
  revision,
  baseUrl: z.string().max(CATUI_LIMITS.baseUrl).trim(),
  model: z.string().max(CATUI_LIMITS.model).trim(),
  apiKey: z.string().max(CATUI_LIMITS.apiKey).trim().nullable(),
});
const commandSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("read") }),
  z.object({ kind: z.literal("clear"), revision }),
  draft.extend({ kind: z.literal("save") }),
  draft.extend({ kind: z.literal("test") }),
]);

export function parseCatuiCommand(value: unknown): CatuiSettingsCommand {
  const result = commandSchema.safeParse(value);
  if (!result.success) throw new Error("Invalid Catui settings request.");
  return result.data;
}

const stored = z.object({
  version: z.literal(1),
  revision,
  connection: draft
    .omit({ revision: true })
    .extend({
      model: z.string().max(CATUI_LIMITS.model).regex(/^\S+$/u),
      apiKey: z
        .string()
        .max(CATUI_LIMITS.apiKey)
        .regex(/^[!-~]+$/u),
    })
    .nullable(),
});

export class CatuiSettingsError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

class SettingsFailure extends Schema.TaggedError<SettingsFailure>()("CatuiSettingsFailure", {
  cause: Schema.Defect(),
}) {}

function refused(status: number, message: string) {
  return new SettingsFailure({ cause: new CatuiSettingsError(status, message) });
}

function storageFailure() {
  return refused(500, sourceText("error.provider.catuiStorage"));
}

async function replaceEncryptedFile(path: string, encrypted: Buffer) {
  await mkdir(dirname(path), { recursive: true, mode: 0o700 });
  const temporary = `${path}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporary, encrypted, { flag: "wx", mode: 0o600, flush: true });
    await rename(temporary, path);
  } finally {
    await rm(temporary, { force: true }).catch(() => undefined);
  }
}

function normalizeBaseUrl(value: string): string | null {
  if (!/^https?:\/\/[^/]/iu.test(value)) return null;
  const url = URL.parse(value);
  if (!url || url.username || url.password || /[?#\\\s]/u.test(value)) return null;
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && local)) return null;
  const baseUrl = url.href.replace(/\/+$/u, "");
  if (baseUrl.length > CATUI_LIMITS.baseUrl || /\/chat\/completions$/iu.test(baseUrl)) return null;
  return baseUrl;
}

export class CatuiSettingsStore {
  readonly #queue = Semaphore.makeUnsafe(1);
  #ready = false;
  #revision = 0;
  #connection: CatuiConnection | null = null;

  constructor(
    private readonly path: string,
    private readonly cipher: SecretCipher,
    private readonly apply: (connection: CatuiConnection | null) => void,
    private readonly test: (connection: CatuiConnection) => Promise<void>,
  ) {}

  #activate(connection: CatuiConnection | null, revisionNumber: number) {
    if (connection) registerSecretValue(connection.apiKey);
    this.#connection = connection;
    this.#revision = revisionNumber;
    this.apply(connection);
  }

  readonly load = Effect.fn("CatuiSettingsStore.load")(function* (this: CatuiSettingsStore) {
    const file = yield* Effect.tryPromise({
      try: () => readFile(this.path),
      catch: (error) => error,
    }).pipe(Effect.result);
    if (Result.isFailure(file)) {
      if (!isMissingFileError(file.failure)) return yield* storageFailure();
      this.#activate(null, 0);
    } else {
      const data = yield* Effect.try({
        try: () => stored.parse(JSON.parse(this.cipher.decrypt(file.success))),
        catch: storageFailure,
      });
      const { connection, revision } = data;
      if (
        connection &&
        (!isAgentModel(connection.model) || normalizeBaseUrl(connection.baseUrl) !== connection.baseUrl)
      )
        return yield* storageFailure();
      this.#activate(connection && { ...connection, revision }, revision);
    }
    this.#ready = true;
  });

  #snapshot(): CatuiSettings {
    return {
      revision: this.#revision,
      baseUrl: this.#connection?.baseUrl ?? "",
      model: this.#connection?.model ?? "",
      hasApiKey: this.#connection !== null,
    };
  }

  readonly execute = Effect.fn("CatuiSettingsStore.execute")(function* (
    this: CatuiSettingsStore,
    command: CatuiSettingsCommand,
  ) {
    if (!this.#ready) return yield* storageFailure();
    if (command.kind === "read") return this.#snapshot();
    if (command.revision !== this.#revision) return yield* refused(409, sourceText("error.provider.catuiConflict"));
    const revision = this.#revision + 1;
    let next: CatuiConnection | null = null;
    if (command.kind !== "clear") {
      const baseUrl = normalizeBaseUrl(command.baseUrl);
      if (!baseUrl) return yield* refused(400, sourceText("error.provider.catuiUrl"));
      if (!isAgentModel(command.model)) return yield* refused(400, sourceText("error.provider.modelIdCharacter"));
      const apiKey = command.apiKey ?? (this.#connection?.baseUrl === baseUrl ? this.#connection.apiKey : null);
      if (!apiKey || !/^[!-~]+$/u.test(apiKey)) return yield* refused(400, sourceText("error.provider.catuiKey"));
      next = { baseUrl, model: command.model, apiKey, revision };
      if (command.kind === "test") {
        const candidate = next;
        registerSecretValue(apiKey, { allowShort: true });
        yield* Effect.tryPromise({
          try: () => this.test(candidate),
          catch: (error) =>
            refused(400, error instanceof CatuiProbeError ? error.message : sourceText("error.provider.catuiTest")),
        });
        if (command.revision !== this.#revision) return yield* refused(409, sourceText("error.provider.catuiConflict"));
        return this.#snapshot();
      }
    }
    return yield* this.#commit(next, revision);
  });

  readonly #commit = Effect.fn("CatuiSettingsStore.commit")(
    function* (this: CatuiSettingsStore, connection: CatuiConnection | null, revision: number) {
      if (revision !== this.#revision + 1) return yield* refused(409, sourceText("error.provider.catuiConflict"));
      const encrypted = yield* Effect.try({
        try: () => this.cipher.encrypt(JSON.stringify({ version: 1, revision, connection })),
        catch: storageFailure,
      });
      yield* Effect.tryPromise({
        try: () => replaceEncryptedFile(this.path, encrypted),
        catch: storageFailure,
      });
      this.#activate(connection, revision);
      return this.#snapshot();
    },
    (operation) => this.#queue.withPermit(operation).pipe(Effect.uninterruptible),
  );
}
