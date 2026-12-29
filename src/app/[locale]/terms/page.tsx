import type { Metadata } from "next";
import { useLocale, useMessages } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { LegalPage, legalMetadata } from "@/app/_shell/legal-page";

export async function generateMetadata(): Promise<Metadata> {
  const language = await getLocale();
  return legalMetadata(language, { document: "terms", messages: await getMessages(), language });
}

export default function TermsPage() {
  return <LegalPage document="terms" messages={useMessages()} language={useLocale()} />;
}
