import { createTranslate, type Translate } from "./message";
import { source as en } from "./messages/en/source";

export type SourceMessages = typeof en;

export const sourceText: Translate<SourceMessages> = createTranslate({
  source: en,
  wireFormat: true,
  locale: "en",
  sourceLocale: "en",
});
