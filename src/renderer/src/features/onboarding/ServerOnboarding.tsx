import type { AgentModelId, AgentProviderId, ServerSummary } from "@openbot/contracts/ipc";
import { Button, ErrorReference, IconButton, X } from "@openbot/ui";
import { SwapLabel } from "@openbot/ui/components/SwapLabel";
import { useText } from "@openbot/ui/text";
import { createSignal, createUniqueId, onSettled, Show, untrack } from "solid-js";
import { serverCanAdminister } from "../servers/server-capabilities";
import { CatuiSettingsPanel, type CatuiSettingsRequest } from "../settings/CatuiSettingsPanel";
import { listenForEscape } from "./onboarding-escape";
import { createSetupProviders, SetupProviderPicker, type SetupProviderProps } from "./SetupProviderPicker";
import { createSetupNext } from "./setup-next";

export interface ServerOnboardingProps {
  serverName: string;
  server?: ServerSummary | undefined;
  catuiSettings?: CatuiSettingsRequest;
  setup: SetupProviderProps;
  onContinue: (provider: AgentProviderId, model: AgentModelId | null) => void;
  onClose?: (() => void) | undefined;
}

export function ServerOnboarding(props: ServerOnboardingProps) {
  const { t } = useText();
  const serverId = () => (serverCanAdminister(props.server, "catui-settings-v1") ? props.server.id : undefined);
  return (
    <Show when={props.catuiSettings && serverId()} keyed fallback={<LegacyServerOnboarding {...props} />}>
      {(id) => {
        const [ready, setReady] = createSignal(false);
        onSettled(() => listenForEscape(() => props.onClose));
        return (
          <main class="onboarding-screen server-onboarding-screen" aria-labelledby="server-onboarding-title">
            <Show when={props.onClose}>
              {(close) => (
                <IconButton class="server-onboarding-close" label={t("common.close")} variant="ghost" onClick={close()}>
                  <X />
                </IconButton>
              )}
            </Show>
            <div class="onboarding-shell">
              <section class="onboarding-panel">
                <h1 id="server-onboarding-title">{t("onboarding.server.title", { server: props.serverName })}</h1>
                <p class="onboarding-description">{t("common.catuiAbout")}</p>
                <Show when={props.catuiSettings}>
                  {(request) => <CatuiSettingsPanel request={request()} serverId={id} onReady={setReady} />}
                </Show>
              </section>
              <div class="onboarding-actions">
                <Button disabled={!ready()} onClick={() => props.onContinue("catui", null)}>
                  {t("onboarding.server.continue")}
                </Button>
              </div>
            </div>
          </main>
        );
      }}
    </Show>
  );
}

function LegacyServerOnboarding(props: ServerOnboardingProps) {
  const { t } = useText();
  const [screenElement, setScreenElement] = createSignal<HTMLElement | undefined>();
  const providers = createSetupProviders(untrack(() => props.setup));
  const next = createSetupNext(providers);
  const reasonId = createUniqueId();

  const blocked = () => {
    const option = next.selectedOption();
    const phase = option?.runtimeStatus?.phase;
    if (phase === "downloading" || phase === "finishing" || option?.connectionState === "connecting") return true;
    return !providers.selectedProviderConnected() && !next.selectedAction();
  };
  const actionLabel = () => {
    const option = next.selectedOption();
    if (!option || blocked() || providers.selectedProviderConnected()) return t("onboarding.server.continue");
    const phase = option.runtimeStatus?.phase;
    if (phase === "not-downloaded") return t("provider.aria.download", { name: option.name });
    if (phase === "download-error" || option.state === "error") return t("provider.aria.retry", { name: option.name });
    return t("provider.aria.connect", { name: option.name });
  };

  onSettled(() => listenForEscape(() => props.onClose));

  function continueToAgent(): void {
    const provider = providers.selectedProvider();
    if (!provider || !providers.selectedProviderConnected()) {
      next.connectSelected();
      return;
    }
    props.onContinue(provider, providers.customSelected() ? providers.customModel() : null);
  }

  return (
    <main
      class="onboarding-screen server-onboarding-screen"
      aria-labelledby="server-onboarding-title"
      ref={(element) => setScreenElement(element)}
    >
      <Show when={props.onClose}>
        {(close) => (
          <IconButton class="server-onboarding-close" label={t("common.close")} variant="ghost" onClick={close()}>
            <X />
          </IconButton>
        )}
      </Show>
      <div class="onboarding-shell">
        <section class="onboarding-panel">
          <h1 id="server-onboarding-title">{t("onboarding.server.title", { server: props.serverName })}</h1>
          <p class="onboarding-description">{t("onboarding.server.description")}</p>
          <div class="onboarding-provider">
            <SetupProviderPicker
              providers={providers}
              ariaLabel={t("onboarding.server.label")}
              label={t("onboarding.server.label")}
              hint={t("onboarding.server.hint")}
              disabled={false}
              menuMount={screenElement()}
            />
          </div>
        </section>

        <Show when={providers.error()}>
          <p class="onboarding-error" role="alert">
            {providers.error()}
            <ErrorReference reference={providers.errorReference()} />
          </p>
        </Show>

        <div class="onboarding-actions">
          <Button
            type="button"
            variant="default"
            class="onboarding-next"
            disabled={blocked()}
            aria-describedby={next.blockedReason() ? reasonId : undefined}
            onClick={continueToAgent}
          >
            <SwapLabel text={actionLabel()} />
          </Button>
          <Show when={next.blockedReason()}>
            {(reason) => (
              <p class="sr-only" id={reasonId}>
                {reason()}
              </p>
            )}
          </Show>
        </div>
      </div>
    </main>
  );
}
