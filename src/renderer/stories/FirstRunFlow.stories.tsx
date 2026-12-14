import type { AgentProviderId, AppSetupState } from "@openbot/contracts/ipc";
import { fn } from "storybook/test";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { FirstRunFlow, type FirstRunFlowProps } from "../src/features/onboarding/FirstRunFlow";
import { MockedOnboardingApi } from "./onboarding-fixture";

const setupState: AppSetupState = { completed: false, preferredProvider: null, preferredModel: null };

const args: FirstRunFlowProps = {
  state: setupState,
  platform: "darwin",
  onSave: fn(async (_provider: AgentProviderId) => undefined),
  onAnalyticsChoice: fn(),
};

const meta = {
  title: "Setup/FirstRunFlow",
  component: FirstRunFlow,
  args,
  parameters: {
    layout: "fullscreen",
    viewport: {
      options: {
        onboardingNarrow: {
          name: "Onboarding — 420 × 760",
          styles: { width: "420px", height: "760px" },
        },
      },
    },
  },
  render: (storyArgs) => (
    <MockedOnboardingApi permissions>
      <FirstRunFlow {...storyArgs} />
    </MockedOnboardingApi>
  ),
} satisfies Meta<typeof FirstRunFlow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Choice: Story = {};

export const ChoiceNarrow: Story = {
  globals: { viewport: "onboardingNarrow" },
};

export const ChoiceWithoutComputerStep: Story = {
  args: { platform: "linux" },
};

export const FinishFails: Story = {
  args: {
    onSave: fn(async () => {
      throw new Error("The settings file is read-only.");
    }),
  },
};

const ACCOUNT_SERVERS: NonNullable<FirstRunFlowProps["existingServers"]> = [
  { id: "host-7f3a91c2", name: "MacBook-Pro", state: "online", logoUrl: null },
  { id: "host-0b6d44e8", name: "MacBook-Air", state: "offline", logoUrl: null },
  { id: "host-52c9e0aa", name: "Research server on a Hetzner VPS in Falkenstein", state: "connecting", logoUrl: null },
];

export const ExistingServers: Story = {
  args: {
    existingServers: ACCOUNT_SERVERS,
    onOpenServer: fn(async () => new Promise<boolean>(() => undefined)),
  },
};

export const ExistingServerOpenFails: Story = {
  args: {
    existingServers: ACCOUNT_SERVERS,
    onOpenServer: fn(async () => {
      throw new Error("The server did not answer.");
    }),
  },
};
