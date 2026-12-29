import type legal from "../../messages/en/legal.json";
import type { LegalOnlyLanguage } from "@/lib/legal";

export type LegalMessages = typeof legal;

/** The documents in a language that the rest of the site does not have. */
export const loadLegalMessages = async (language: LegalOnlyLanguage): Promise<LegalMessages> =>
  (await import(`../../messages/${language}/legal.json`)).default;
