import { CATUI_LIMITS, type CatuiSettings } from "../ipc-catui-settings";
import { isDynamicRecord, isString } from "../runtime-values";
import {
  adminRoute,
  boolean,
  count,
  fields,
  nullable,
  type OptionalRouteCodec,
  oneOf,
  string,
  variant,
} from "./admin-wire";

export const CATUI_SETTINGS_CAPABILITY = "catui-settings-v1";
export const CATUI_SETTINGS_ROUTE = "/v1/admin/host/catui-settings";

const draft = fields({
  kind: oneOf("save", "test"),
  revision: count,
  baseUrl: string(CATUI_LIMITS.baseUrl),
  model: string(CATUI_LIMITS.model),
  apiKey: nullable(string(CATUI_LIMITS.apiKey)),
});
const command = variant({
  read: fields({ kind: oneOf("read") }),
  clear: fields({ kind: oneOf("clear"), revision: count }),
  save: draft,
  test: draft,
});
const settings = fields({
  revision: count,
  baseUrl: string(CATUI_LIMITS.baseUrl),
  model: string(CATUI_LIMITS.model),
  hasApiKey: boolean,
});
export const CATUI_SETTINGS_CODECS: ReadonlyMap<string, OptionalRouteCodec> = new Map([
  [CATUI_SETTINGS_ROUTE, adminRoute(command, settings)],
]);

export function decodeCatuiSettingsResponse(value: unknown): CatuiSettings {
  const result = settings(value);
  if (
    !isDynamicRecord(result) ||
    !isString(result.baseUrl) ||
    !isString(result.model) ||
    typeof result.revision !== "number" ||
    typeof result.hasApiKey !== "boolean"
  )
    throw new Error("Invalid Catui settings response.");
  return { baseUrl: result.baseUrl, model: result.model, revision: result.revision, hasApiKey: result.hasApiKey };
}
