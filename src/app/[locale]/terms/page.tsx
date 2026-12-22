import type { Metadata } from "next";
import { useMessages } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { TextPage } from "@/components/text-page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("terms");
  return pageMetadata(await getLocale(), "/terms", t("metaTitle"), t("metaDescription"));
}

export default function TermsPage() {
  const { terms } = useMessages();
  return <TextPage title={terms.title} sections={terms.sections} />;
}
