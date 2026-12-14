import { isDynamicRecord, isString } from "./runtime-values";

export const CATUI_LIMITS = { baseUrl: 2048, model: 160, apiKey: 8192 } as const;
export const CATUI_BASE_URL_EXAMPLE = "https://api.openai.com/v1";

export interface CatuiSettings {
  baseUrl: string;
  model: string;
  hasApiKey: boolean;
  revision: number;
}

export type CatuiSettingsCommand =
  | { kind: "read" }
  | { kind: "clear"; revision: number }
  | { kind: "save" | "test"; revision: number; baseUrl: string; model: string; apiKey: string | null };

export function decodeCatuiSettings(value: unknown): CatuiSettings {
  if (
    !isDynamicRecord(value) ||
    !isString(value.baseUrl) ||
    value.baseUrl.length > CATUI_LIMITS.baseUrl ||
    !isString(value.model) ||
    value.model.length > CATUI_LIMITS.model ||
    typeof value.hasApiKey !== "boolean" ||
    typeof value.revision !== "number" ||
    !Number.isSafeInteger(value.revision) ||
    value.revision < 0
  )
    throw new Error("Invalid Catui settings.");
  return { baseUrl: value.baseUrl, model: value.model, hasApiKey: value.hasApiKey, revision: value.revision };
}

export function catuiKeyRequired(saved: CatuiSettings, baseUrl: string): boolean {
  return !saved.hasApiKey || saved.baseUrl !== baseUrl.trim().replace(/\/+$/u, "");
}
