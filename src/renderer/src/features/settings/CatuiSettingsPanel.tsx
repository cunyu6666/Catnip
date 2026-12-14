import {
  CATUI_BASE_URL_EXAMPLE,
  CATUI_LIMITS,
  type CatuiSettings,
  type CatuiSettingsCommand,
  catuiKeyRequired,
  type OpenBotDesktopApi,
} from "@openbot/contracts/ipc";
import { Button, ConfirmDialog, Field, Input, SettingsSection, Text } from "@openbot/ui";
import { useText } from "@openbot/ui/text";
import { createEffect, createStore, onSettled, Show } from "solid-js";

export type CatuiSettingsRequest = OpenBotDesktopApi["hostAdmin"]["catuiSettings"];

interface ConnectionForm {
  saved: CatuiSettings | null;
  baseUrl: string;
  model: string;
  apiKey: string;
  busy: CatuiSettingsCommand["kind"] | null;
  result: "test" | "save" | null;
  error: string;
  confirming: boolean;
}

export function CatuiSettingsPanel(props: {
  serverId: string;
  request: CatuiSettingsRequest;
  onReady?: (ready: boolean) => void;
}) {
  const { t, errorMessage } = useText();
  const [form, setForm] = createStore<ConnectionForm>({
    saved: null,
    baseUrl: "",
    model: "",
    apiKey: "",
    busy: null,
    result: null,
    error: "",
    confirming: false,
  });
  const busy = () => form.busy !== null;
  const needsKey = () => !form.saved || catuiKeyRequired(form.saved, form.baseUrl);
  const placeholder = () => (needsKey() ? "" : t("common.catuiKeep"));
  const ready = () =>
    Boolean(form.saved && form.baseUrl.trim() && form.model.trim() && (form.apiKey.trim() || !needsKey()));
  const dirty = () => form.baseUrl !== form.saved?.baseUrl || form.model !== form.saved?.model || Boolean(form.apiKey);

  const saveDisabled = () => busy() || !ready() || !dirty();
  const testDisabled = () => busy() || !ready();

  createEffect(
    () => ({ saved: Boolean(form.saved?.hasApiKey && !busy() && !dirty()), onReady: props.onReady }),
    ({ saved, onReady }) => {
      onReady?.(saved);
    },
  );

  function edit(field: "baseUrl" | "model" | "apiKey", value: string) {
    setForm((state) => {
      if (field === "baseUrl" && value !== state.baseUrl) state.apiKey = "";
      state[field] = value;
      state.result = null;
      state.error = "";
    });
  }

  async function run(command: CatuiSettingsCommand) {
    if (busy()) return;
    setForm((state) => {
      state.busy = command.kind;
      state.result = null;
      state.error = "";
    });
    try {
      const saved = await props.request(command, props.serverId);
      setForm((state) => {
        if (command.kind !== "test") {
          state.saved = saved;
          state.baseUrl = saved.baseUrl;
          state.model = saved.model;
          state.apiKey = "";
        }
        if (command.kind === "test" || command.kind === "save") state.result = command.kind;
      });
    } catch (error) {
      const message = errorMessage(error, t("server.settings.actionFailed"));
      setForm((state) => {
        state.error = message;
      });
    } finally {
      setForm((state) => {
        state.busy = null;
        state.confirming = false;
      });
    }
  }

  function submit(kind: "test" | "save") {
    if (!form.saved || !ready()) return;
    void run({
      kind,
      revision: form.saved.revision,
      baseUrl: form.baseUrl.trim(),
      model: form.model.trim(),
      apiKey: form.apiKey.trim() || null,
    });
  }

  onSettled(() => {
    void run({ kind: "read" });
  });

  return (
    <SettingsSection title={t("common.catuiTitle")}>
      <div class="custom-provider-fields">
        <Show when={form.busy === "read"}>
          <Text>{t("common.loading")}</Text>
        </Show>
        <Show when={form.saved}>
          <Field label={t("customProvider.field.baseUrl")}>
            <Input
              type="url"
              autocomplete="off"
              spellcheck={false}
              maxlength={CATUI_LIMITS.baseUrl}
              placeholder={CATUI_BASE_URL_EXAMPLE}
              value={form.baseUrl}
              disabled={busy()}
              onValueChange={(value) => edit("baseUrl", value)}
            />
          </Field>
          <Field label={t("customProvider.model.idColumn")}>
            <Input
              autocomplete="off"
              spellcheck={false}
              maxlength={CATUI_LIMITS.model}
              value={form.model}
              disabled={busy()}
              onValueChange={(value) => edit("model", value)}
            />
          </Field>
          <Field label={t("customProvider.field.apiKey")}>
            <Input
              type="password"
              autocomplete="off"
              spellcheck={false}
              maxlength={CATUI_LIMITS.apiKey}
              placeholder={placeholder()}
              value={form.apiKey}
              disabled={busy()}
              onValueChange={(value) => edit("apiKey", value)}
            />
          </Field>
          <div class="settings-modal-save-actions">
            <Button
              type="button"
              loading={form.busy === "save"}
              disabled={saveDisabled()}
              onClick={() => submit("save")}
            >
              {t("common.save")}
            </Button>
            <Button
              type="button"
              variant="outline"
              loading={form.busy === "test"}
              disabled={testDisabled()}
              onClick={() => submit("test")}
            >
              {t("mcp.panel.testConnection")}
            </Button>
            <Show when={form.saved?.hasApiKey}>
              <Button
                type="button"
                variant="destructive-ghost"
                disabled={busy()}
                onClick={() =>
                  setForm((state) => {
                    state.confirming = true;
                  })
                }
              >
                {t("common.remove")}
              </Button>
            </Show>
          </div>
          <Show when={form.result}>
            <Text role="status">
              {form.result === "test" ? t("provider.status.connected") : t("provider.settings.environmentSaved")}
            </Text>
          </Show>
        </Show>
        <Show when={form.error}>
          <Text role="alert" tone="danger">
            {form.error}
          </Text>
          <Button type="button" variant="outline" disabled={busy()} onClick={() => void run({ kind: "read" })}>
            {t("common.catuiReload")}
          </Button>
        </Show>
      </div>
      <ConfirmDialog
        open={form.confirming}
        initialFocus="cancel"
        title={t("common.catuiClear")}
        confirmLabel={t("common.remove")}
        pending={form.busy === "clear"}
        onCancel={() =>
          setForm((state) => {
            state.confirming = false;
          })
        }
        onConfirm={() => {
          if (form.saved) return run({ kind: "clear", revision: form.saved.revision });
        }}
      />
    </SettingsSection>
  );
}
