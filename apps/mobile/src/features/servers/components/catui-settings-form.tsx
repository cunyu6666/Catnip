import {
  CATUI_BASE_URL_EXAMPLE,
  CATUI_LIMITS,
  type CatuiSettings,
  type CatuiSettingsCommand,
  catuiKeyRequired,
} from "@openbot/contracts/ipc";
import { Typography } from "heroui-native";
import { useEffect, useState } from "react";
import { Alert } from "react-native";
import type { ProviderAdmin } from "@/features/servers/model/provider-admin";
import {
  SettingsContent,
  SettingsNote,
  SettingsRow,
  SettingsSection,
} from "@/features/settings/components/settings-content";
import { SheetFormField } from "@/shared/components/sheet-form-field";
import { SheetSaveAction } from "@/shared/components/sheet-save-action";
import { useText } from "@/shared/lib/text";

export function CatuiSettingsForm({ request }: { request: NonNullable<ProviderAdmin["catuiSettings"]> }) {
  const { t, errorMessage } = useText();
  const [saved, setSaved] = useState<CatuiSettings | null>(null);
  const [baseUrl, setBaseUrl] = useState("");
  const [model, setModel] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [pending, setPending] = useState<CatuiSettingsCommand["kind"] | null>("read");
  const busy = pending !== null;
  const [error, setError] = useState<unknown>(null);
  const [result, setResult] = useState<"test" | "save" | null>(null);
  const [readCommand, setReadCommand] = useState({ kind: "read" } as const);

  useEffect(() => {
    let active = true;
    setPending("read");
    setError(null);
    setResult(null);
    setApiKey("");
    void request(readCommand)
      .then(
        (data) => {
          if (!active) return;
          setSaved(data);
          setBaseUrl(data.baseUrl);
          setModel(data.model);
        },
        (failure) => {
          if (active) setError(failure);
        },
      )
      .finally(() => {
        if (active) setPending(null);
      });
    return () => {
      active = false;
    };
  }, [request, readCommand]);

  const needsKey = !saved || catuiKeyRequired(saved, baseUrl);
  const ready = Boolean(saved && !busy && baseUrl.trim() && model.trim() && (apiKey.trim() || !needsKey));
  const dirty = baseUrl !== saved?.baseUrl || model !== saved?.model || Boolean(apiKey);

  function edit() {
    setResult(null);
    setError(null);
  }

  async function submit(kind: "save" | "test" | "clear") {
    if (!saved || busy || (kind !== "clear" && !ready)) return;
    const command: CatuiSettingsCommand =
      kind === "clear"
        ? { kind, revision: saved.revision }
        : {
            kind,
            revision: saved.revision,
            baseUrl: baseUrl.trim(),
            model: model.trim(),
            apiKey: apiKey.trim() || null,
          };
    setPending(kind);
    edit();
    try {
      const data = await request(command);
      if (kind !== "test") {
        setSaved(data);
        setBaseUrl(data.baseUrl);
        setModel(data.model);
        setApiKey("");
      }
      if (kind !== "clear") setResult(kind);
    } catch (failure) {
      setError(failure);
    } finally {
      setPending(null);
    }
  }

  function confirmClear() {
    Alert.alert(t("common.catuiClear"), undefined, [
      { text: t("common.cancel"), style: "cancel" },
      { text: t("common.remove"), style: "destructive", onPress: () => void submit("clear") },
    ]);
  }

  return (
    <SettingsContent>
      {saved ? (
        <>
          <SheetSaveAction
            dirty={dirty}
            canSave={ready}
            pending={pending === "save"}
            onSave={() => void submit("save")}
          />
          <SettingsSection title={t("common.catuiTitle")} footer={t("common.catuiAbout")}>
            <SheetFormField
              label={t("mobile.server.customProviders.baseUrl")}
              autoCapitalize="none"
              autoCorrect={false}
              inputMode="url"
              placeholder={CATUI_BASE_URL_EXAMPLE}
              maxLength={CATUI_LIMITS.baseUrl}
              value={baseUrl}
              editable={!busy}
              onChangeText={(value) => {
                edit();
                setBaseUrl(value);
                setApiKey("");
              }}
            />
            <SheetFormField
              label={t("mobile.agent.runtime.model")}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={CATUI_LIMITS.model}
              value={model}
              editable={!busy}
              onChangeText={(value) => {
                edit();
                setModel(value);
              }}
            />
            <SheetFormField
              label={t("mobile.server.providers.apiKey")}
              autoCapitalize="none"
              autoCorrect={false}
              secureTextEntry
              placeholder={needsKey ? "" : t("common.catuiKeep")}
              maxLength={CATUI_LIMITS.apiKey}
              value={apiKey}
              editable={!busy}
              onChangeText={(value) => {
                edit();
                setApiKey(value);
              }}
            />
          </SettingsSection>
          <SettingsSection>
            <SettingsRow disclosure={false} disabled={!ready} onPress={() => void submit("test")}>
              <Typography.Paragraph className="text-accent">{t("mobile.server.mcp.test")}</Typography.Paragraph>
            </SettingsRow>
            {saved.hasApiKey ? (
              <SettingsRow disclosure={false} disabled={busy} onPress={confirmClear}>
                <Typography.Paragraph className="text-danger-text">{t("common.remove")}</Typography.Paragraph>
              </SettingsRow>
            ) : null}
          </SettingsSection>
        </>
      ) : null}
      {busy ? <SettingsNote>{t("common.loading")}</SettingsNote> : null}
      {result ? (
        <SettingsNote>
          {result === "test" ? t("mobile.server.providers.status.connected") : t("mobile.server.providers.keySaved")}
        </SettingsNote>
      ) : null}
      {error ? (
        <SettingsSection footer={errorMessage(error, t("mobile.server.providers.actionFailed"))}>
          <SettingsRow disclosure={false} disabled={busy} onPress={() => setReadCommand({ kind: "read" })}>
            <Typography.Paragraph className="text-accent">{t("common.catuiReload")}</Typography.Paragraph>
          </SettingsRow>
        </SettingsSection>
      ) : null}
    </SettingsContent>
  );
}
