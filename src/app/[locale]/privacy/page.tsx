import type { Metadata } from "next";
import { useMessages } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { TextPage } from "@/components/text-page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("privacy");
  return pageMetadata(await getLocale(), "/privacy", t("metaTitle"), t("metaDescription"));
}

export default function PrivacyPage() {
  const { privacy } = useMessages();
  return <TextPage title={privacy.title} sections={privacy.sections} />;
}
