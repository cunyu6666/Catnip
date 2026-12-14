import { LOCAL_SERVER_ID } from "@openbot/contracts/ipc";
import { errorReference } from "@openbot/user-errors";
import { createSignal } from "solid-js";
import { CatuiSettingsPanel } from "../settings/CatuiSettingsPanel";
import { onboardingPort } from "./onboarding-port";

export function createSetupError() {
  const [error, setError] = createSignal<{ message: string; cause?: unknown }>({ message: "" });
  return {
    error: () => error().message,
    errorReference: () => errorReference(error().cause),
    setError: (message: string, cause?: unknown) => {
      setError({ message, cause });
    },
    clearErrors: () => {
      setError({ message: "" });
    },
  };
}

export function CatuiSetup(props: { onReady: (ready: boolean) => void }) {
  return (
    <CatuiSettingsPanel
      serverId={LOCAL_SERVER_ID}
      request={(command, serverId) => onboardingPort().hostAdmin.catuiSettings(command, serverId)}
      onReady={props.onReady}
    />
  );
}
