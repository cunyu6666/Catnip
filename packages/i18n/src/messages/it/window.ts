import type { PartialTranslation } from "../../message";
import type { messages as source } from "../en/window";

export const messages = {
  "window.localHostTitle": "Catnip Host locale",
  "window.localClientTitle": "Catnip Client locale",
  "window.computerUsePermissionTitle": "Attiva Controllo del computer",
  "window.rendererStoppedTitle": "Catnip ha smesso di funzionare",
  "window.rendererStoppedBody":
    "La finestra si è fermata più volte. Le tue chat sono salvate e i tuoi agenti continuano a lavorare.",
  "window.rendererStoppedReload": "Ricarica",
} as const satisfies PartialTranslation<typeof source>;
