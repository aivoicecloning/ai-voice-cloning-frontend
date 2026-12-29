import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { loadLegalMessages } from "@/i18n/legal-messages";
import { isLegalOnlyLanguage, LEGAL_ONLY_LANGUAGES, type LegalDocument } from "@/lib/legal";
import { LegalPage, legalMetadata } from "./legal-page";

type Props = { params: Promise<{ language: string }> };

/** A document in a language that the rest of the site does not have, for example /terms/cs. */
export function createTranslatedPage(document: LegalDocument) {
  async function load({ params }: Props) {
    const { language } = await params;
    if (!isLegalOnlyLanguage(language)) notFound();
    return { document, language, messages: await loadLegalMessages(language) };
  }

  return {
    generateStaticParams: () => Object.keys(LEGAL_ONLY_LANGUAGES).map((language) => ({ language })),
    generateMetadata: async (props: Props): Promise<Metadata> => legalMetadata(await getLocale(), await load(props)),
    Page: async (props: Props) => <LegalPage {...await load(props)} />,
  };
}
