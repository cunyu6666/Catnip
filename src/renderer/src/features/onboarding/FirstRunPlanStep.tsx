import { useText } from "@openbot/ui/text";
import { CatuiSetup } from "./CatuiSetup";

export function FirstRunPlanStep(props: { onReady: (ready: boolean) => void }) {
  const { t } = useText();
  return (
    <section class="onboarding-panel" aria-labelledby="onboarding-title">
      <h1 id="onboarding-title">{t("common.catuiTitle")}</h1>
      <p class="onboarding-description">{t("common.catuiAbout")}</p>
      <div class="onboarding-provider">
        <CatuiSetup onReady={props.onReady} />
      </div>
    </section>
  );
}
