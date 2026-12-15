import type { AppLogoVariant } from "@openbot/brand";
import type { AgentModelId, AgentProviderId, AppSetupState, DesktopPlatform } from "@openbot/contracts/ipc";
import { Button, ErrorReference } from "@openbot/ui";
import { useText } from "@openbot/ui/text";
import { createEffect, createSignal, createStore, For, Match, Show, Switch, untrack } from "solid-js";
import { desktopAnalytics } from "../../analytics";
import { ComputerUseSetup } from "../computer-use/ComputerUseSetup";
import { createSetupError } from "./CatuiSetup";
import { FirstRunChoice, FirstRunTeam } from "./FirstRunChoice";
import { FirstRunExistingServers, type FirstRunServer } from "./FirstRunExistingServers";
import { FirstRunLaunch } from "./FirstRunLaunch";
import { FirstRunPlanStep } from "./FirstRunPlanStep";
import { firstRunTransition } from "./first-run-transition";
import { OnboardingComputerVisual } from "./OnboardingComputerVisual";
import { createOnboardingAvatarVariant, createOnboardingTeam, onboardingSessionSeed } from "./onboarding-avatars";
import type { OnboardingJourney } from "./onboarding-context";
import { onboardingPort } from "./onboarding-port";

export interface FirstRunFlowProps {
  state: AppSetupState;
  platform: DesktopPlatform;
  onSave: (provider: AgentProviderId, model: AgentModelId | null, journey: OnboardingJourney) => Promise<void>;
  onAnalyticsChoice: (enabled: boolean, chosen: boolean) => void;
  logoVariant?: AppLogoVariant;
  existingServers?: readonly FirstRunServer[];
  onOpenServer?: (serverId: string, provider: AgentProviderId) => Promise<boolean>;
}

const TEAM_SIZE = 7;
const TERMS_URL = "https://openbot.run/terms";
const PRIVACY_URL = "https://openbot.run/privacy";

type FirstRunStep = "choose" | "plan" | "computer";
type FirstRunPath = "plan" | null;

interface FirstRunState {
  step: FirstRunStep;
  path: FirstRunPath;
  saving: boolean;
  analytics: boolean;
  analyticsAsked: boolean;
  analyticsTouched: boolean;
  startNew: boolean;
  openingServer: string | null;
}

export function FirstRunFlow(props: FirstRunFlowProps) {
  const { t, errorMessage } = useText();
  const [state, setState] = createStore<FirstRunState>({
    step: "choose",
    path: null,
    saving: false,
    analytics: false,
    analyticsAsked: false,
    analyticsTouched: false,
    startNew: false,
    openingServer: null,
  });
  void onboardingPort()
    .getAnalyticsDefault()
    .then(({ enabled }) =>
      setState((current) => {
        if (current.analyticsTouched) return;
        current.analytics = enabled;
        current.analyticsAsked = !enabled;
      }),
    )
    .catch(() =>
      setState((current) => {
        current.analyticsAsked = true;
      }),
    );
  const [ready, setReady] = createSignal(false);
  const providers = createSetupError();
  const computerAvatar = createOnboardingAvatarVariant(onboardingSessionSeed(), "computer");
  const team = createOnboardingTeam(onboardingSessionSeed(), TEAM_SIZE);

  const stepsFor = (path: FirstRunPath): FirstRunStep[] => {
    const permissions: FirstRunStep[] = props.platform === "darwin" ? ["computer"] : [];
    return path === "plan" ? ["choose", "plan", ...permissions] : ["choose", ...permissions];
  };
  const steps = () => stepsFor(state.path);
  const stepNumber = () => steps().indexOf(state.step) + 1;
  const lastStep = () => stepNumber() === steps().length;
  const existingShown = () =>
    state.step === "choose" &&
    !state.startNew &&
    state.path === null &&
    !state.analyticsTouched &&
    (props.existingServers?.length ?? 0) > 0;
  const shownStep = () => (existingShown() ? "existing" : state.step);

  function trackStep(
    action: "viewed" | "next" | "back" | "skipped",
    path: FirstRunPath | "existing" = state.path,
  ): void {
    desktopAnalytics.track("onboarding_step", { step: shownStep(), action, ...(path ? { path } : {}) });
  }
  createEffect(shownStep, () => untrack(() => trackStep("viewed")));

  function moveTo(step: FirstRunStep): void {
    providers.clearErrors();
    void firstRunTransition("step", () => {
      setState((current) => {
        current.step = step;
      });
    });
  }

  function usePlan(): void {
    props.onAnalyticsChoice(state.analytics, state.analyticsTouched);
    trackStep("next", "plan");
    setState((current) => {
      current.path = "plan";
    });
    moveTo("plan");
  }

  function nextStep(): void {
    const following = steps()[stepNumber()];
    if (!ready()) return;
    trackStep("next");
    if (following) moveTo(following);
    else void finish();
  }

  async function openServer(server: FirstRunServer): Promise<void> {
    if (state.openingServer !== null || !props.onOpenServer) return;
    props.onAnalyticsChoice(state.analytics, state.analyticsTouched);
    trackStep("next", "existing");
    setState((current) => {
      current.openingServer = server.id;
    });
    providers.setError("");
    const failed = t("onboarding.existing.openFailed", { name: server.name });
    try {
      if (await props.onOpenServer(server.id, "catui")) return;
      providers.setError(failed);
    } catch (cause) {
      providers.setError(errorMessage(cause, failed), cause);
    }
    setState((current) => {
      current.openingServer = null;
    });
  }

  function startNew(): void {
    trackStep("skipped");
    providers.clearErrors();
    void firstRunTransition("step", () => {
      setState((current) => {
        current.startNew = true;
      });
    });
  }

  function previousStep(): void {
    const previous = steps()[stepNumber() - 2];
    if (!previous) return;
    trackStep("back");
    moveTo(previous);
  }

  async function finish(): Promise<void> {
    if (!ready() || state.saving) return;
    setState((current) => {
      current.saving = true;
    });
    providers.setError("");
    try {
      await props.onSave("catui", null, {
        ...(state.path ? { path: state.path } : {}),
        skipped: false,
      });
    } catch (cause) {
      providers.setError(errorMessage(cause, t("onboarding.error.finish")), cause);
      setState((current) => {
        current.saving = false;
      });
    }
  }

  const busy = () => state.saving;
  const [launchShown, setLaunchShown] = createSignal(false);
  createEffect(busy, (waiting) => {
    if (waiting === untrack(launchShown)) return;
    void firstRunTransition("open", () => {
      setLaunchShown(busy());
    });
  });
  const stepsShown = () => !launchShown();
  const nextDisabled = () => !ready() || busy();
  const logoVariant = () => props.logoVariant ?? "production";
  const mainLabel = () => (lastStep() ? t("onboarding.action.open") : t("onboarding.action.next"));

  return (
    <main class="onboarding-screen first-run-screen" data-step={state.step}>
      <Show
        when={stepsShown()}
        fallback={<FirstRunLaunch team={team} variant={logoVariant()} downloading={false} progress={null} />}
      >
        <div class="onboarding-shell">
          <Show when={state.step !== "choose"}>
            <nav
              class="onboarding-progress"
              aria-label={t("onboarding.progress", { step: stepNumber(), total: steps().length })}
            >
              <For each={steps()}>
                {(_item, index) => (
                  <span
                    class={index() + 1 === stepNumber() ? "is-active" : index() + 1 < stepNumber() ? "is-complete" : ""}
                  />
                )}
              </For>
            </nav>
          </Show>

          <div class="onboarding-step" data-step={shownStep()}>
            <Switch>
              <Match when={state.step === "choose"}>
                <section class="first-run-choice" aria-labelledby="onboarding-title">
                  <FirstRunTeam team={team} />
                  <Show
                    when={existingShown()}
                    fallback={
                      <FirstRunChoice
                        team={team}
                        disabled={busy()}
                        loading={busy()}
                        onUsePlan={usePlan}
                        analytics={state.analytics}
                        analyticsAsked={state.analyticsAsked}
                        onAnalyticsChange={(enabled) =>
                          setState((current) => {
                            current.analytics = enabled;
                            current.analyticsTouched = true;
                          })
                        }
                        onOpenTerms={() => void onboardingPort().openUrl(TERMS_URL)}
                        onOpenPrivacy={() => void onboardingPort().openUrl(PRIVACY_URL)}
                      />
                    }
                  >
                    <FirstRunExistingServers
                      servers={props.existingServers ?? []}
                      opening={state.openingServer}
                      disabled={busy()}
                      onOpen={(server) => void openServer(server)}
                      onStartNew={startNew}
                      onOpenTerms={() => void onboardingPort().openUrl(TERMS_URL)}
                      onOpenPrivacy={() => void onboardingPort().openUrl(PRIVACY_URL)}
                    />
                  </Show>
                </section>
              </Match>

              <Match when={state.step === "plan"}>
                <FirstRunPlanStep onReady={setReady} />
              </Match>

              <Match when={state.step === "computer"}>
                <section class="onboarding-panel onboarding-panel-computer" aria-labelledby="onboarding-title">
                  <h1 id="onboarding-title">{t("onboarding.computer.title")}</h1>
                  <OnboardingComputerVisual avatar={computerAvatar} />
                  <ComputerUseSetup variant="compact" />
                </section>
              </Match>
            </Switch>
          </div>

          <Show when={providers.error()}>
            <p class="onboarding-error" role="alert">
              {providers.error()}
              <ErrorReference reference={providers.errorReference()} />
            </p>
          </Show>

          <Show when={state.step !== "choose"}>
            <div class="onboarding-actions">
              <Button type="button" variant="outline" class="onboarding-back" disabled={busy()} onClick={previousStep}>
                {t("common.back")}
              </Button>
              <Button
                type="button"
                variant="default"
                class="onboarding-next"
                disabled={nextDisabled()}
                loading={busy()}
                loadingLabel={t("onboarding.opening")}
                onClick={nextStep}
              >
                {mainLabel()}
              </Button>
            </div>
          </Show>
        </div>
      </Show>
    </main>
  );
}
