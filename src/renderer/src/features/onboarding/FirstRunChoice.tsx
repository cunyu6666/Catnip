import { Button, ChevronRight, Spinner } from "@openbot/ui";
import { AgentAvatar } from "@openbot/ui/features/agents/AgentAvatar";
import { useText } from "@openbot/ui/text";
import { createUniqueId, For, Show } from "solid-js";
import { AnalyticsConsentRow, ConsentNotice } from "./AnalyticsConsent";
import type { OnboardingAvatarVariant } from "./onboarding-avatars";

export interface FirstRunChoiceProps {
  team: readonly OnboardingAvatarVariant[];
  disabled: boolean;
  loading: boolean;
  onUsePlan: () => void;
  analytics: boolean;
  analyticsAsked: boolean;
  onAnalyticsChange: (enabled: boolean) => void;
  onOpenTerms: () => void;
  onOpenPrivacy: () => void;
}

export function FirstRunChoice(props: FirstRunChoiceProps) {
  const { t } = useText();
  const detailId = createUniqueId();
  return (
    <>
      <h1 id="onboarding-title" class="first-run-choice-title">
        {t("onboarding.choice.title")}
      </h1>
      <div class="first-run-choice-rows">
        <Button
          type="button"
          variant="ghost"
          class="first-run-choice-row"
          disabled={props.disabled || props.loading}
          aria-busy={props.loading ? "true" : undefined}
          aria-label={t("common.catuiTitle")}
          aria-describedby={detailId}
          onClick={() => props.onUsePlan()}
        >
          <span class="first-run-choice-row-text">
            <strong>{t("common.catuiTitle")}</strong>
            <span id={detailId}>{t("common.catuiAbout")}</span>
          </span>
          <Show
            when={props.loading}
            fallback={<ChevronRight class="first-run-choice-row-chevron" aria-hidden="true" />}
          >
            <Spinner size="sm" label={t("onboarding.opening")} />
          </Show>
        </Button>
        <Show when={props.analyticsAsked}>
          <AnalyticsConsentRow
            checked={props.analytics}
            disabled={props.disabled}
            agents={props.team.slice(2, 5)}
            onChange={(enabled) => props.onAnalyticsChange(enabled)}
          />
        </Show>
      </div>
      <ConsentNotice onOpenTerms={() => props.onOpenTerms()} onOpenPrivacy={() => props.onOpenPrivacy()} />
    </>
  );
}

export function FirstRunTeam(props: { team: readonly OnboardingAvatarVariant[] }) {
  return (
    <div class="first-run-choice-team" aria-hidden="true">
      <For each={props.team}>
        {(member) => (
          <AgentAvatar
            seed={member.seed}
            hue={member.hue}
            motion="idle"
            animationOffset={member.animationOffset}
            followPointer
            class="first-run-choice-avatar"
          />
        )}
      </For>
    </div>
  );
}
