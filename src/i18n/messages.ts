import type content from "../../messages/en/content.json";
import type legal from "../../messages/en/legal.json";
import type ui from "../../messages/en/ui.json";
import type { Locale } from "./routing";

export type Messages = typeof ui & typeof content & typeof legal;

export async function loadMessages(locale: Locale): Promise<Messages> {
  const [ui, content, legal] = await Promise.all([
    import(`../../messages/${locale}/ui.json`),
    import(`../../messages/${locale}/content.json`),
    import(`../../messages/${locale}/legal.json`),
  ]);
  return { ...ui.default, ...content.default, ...legal.default };
}
