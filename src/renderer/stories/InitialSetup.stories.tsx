import { onCleanup } from "solid-js";
import { fn } from "storybook/test";
import type { Meta, StoryObj } from "storybook-solidjs-vite";
import { InitialSetup } from "../src/features/onboarding/InitialSetup";
import { createMockOpenBot } from "./mock-openbot";

type InitialSetupArgs = Parameters<typeof InitialSetup>[0];

function MockedInitialSetup(props: { args: InitialSetupArgs }) {
  const previousApi = window.openbot;
  const mock = createMockOpenBot();
  window.openbot = mock.api;
  onCleanup(() => {
    mock.dispose();
    window.openbot = previousApi;
  });
  return <InitialSetup {...props.args} />;
}

const args: InitialSetupArgs = {
  state: { completed: false, preferredProvider: "codex", preferredModel: null },
  platform: "darwin",
  accountEmail: "ada@example.com",
  onSave: fn(async () => undefined),
  onPreviewInvite: fn(async () => {
    throw new Error("Not available in this story.");
  }),
  onJoinRemote: fn(async () => undefined),
  onClose: fn(),
};

const meta = {
  title: "Setup/InitialSetup",
  component: InitialSetup,
  args,
  parameters: { layout: "fullscreen" },
  render: (storyArgs) => <MockedInitialSetup args={storyArgs} />,
} satisfies Meta<typeof InitialSetup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstRun: Story = {};
