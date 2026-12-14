import { CATUI_SETTINGS_CAPABILITY, CATUI_SETTINGS_ROUTE } from "@openbot/contracts/team-protocol/catui-settings-v1";
import { sourceText } from "@openbot/i18n/source";
import { runCauseEffect } from "../../backend/effect-boundary";
import { CatuiSettingsError, parseCatuiCommand } from "../catui-settings-store";
import type { TeamApiAdmin } from "./dependencies";
import { HttpError } from "./http-error";
import type { RouteOutcome, TeamApiRequestContext } from "./request-context";
import { readJson, requireAdmin } from "./request-helpers";

export async function routeCatuiSettings(
  context: TeamApiRequestContext,
  admin: TeamApiAdmin | undefined,
): Promise<RouteOutcome> {
  const { method, url, member, request, capabilities, json } = context;
  if (method !== "POST" || url.pathname !== CATUI_SETTINGS_ROUTE) return "unmatched";
  requireAdmin(member);
  if (!admin?.catuiSettings || !capabilities.has(CATUI_SETTINGS_CAPABILITY))
    throw new HttpError(400, sourceText("error.team.providersUnsupported"));
  const body = await readJson(request);
  let command: ReturnType<typeof parseCatuiCommand>;
  try {
    command = parseCatuiCommand(body);
  } catch {
    throw new HttpError(400, "Invalid Catui settings request.");
  }
  try {
    return json(200, await runCauseEffect(admin.catuiSettings.execute(command)));
  } catch (error) {
    if (error instanceof CatuiSettingsError) throw new HttpError(error.status, error.message);
    throw error;
  }
}
