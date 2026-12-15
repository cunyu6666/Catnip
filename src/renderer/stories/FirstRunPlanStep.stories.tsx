import { fn } from "storybook/test";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { FirstRunPlanStep } from "../src/features/onboarding/FirstRunPlanStep";
import { MockedOnboardingApi } from "./onboarding-fixture";

const meta = {
  title: "Onboarding/First run model service",
  component: FirstRunPlanStep,
  args: { onReady: fn() },
  render: (args) => (
    <MockedOnboardingApi>
      <main class="onboarding-screen first-run-screen" data-step="plan">
        <div class="onboarding-shell">
          <FirstRunPlanStep {...args} />
        </div>
      </main>
    </MockedOnboardingApi>
  ),
} satisfies Meta<typeof FirstRunPlanStep>;

export default meta;
export const SharedModel: StoryObj<typeof meta> = {};
