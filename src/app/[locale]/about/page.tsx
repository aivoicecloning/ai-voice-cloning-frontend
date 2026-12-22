import type { Metadata } from "next";
import { useMessages } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { TextPage } from "@/components/text-page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("about");
  return pageMetadata(await getLocale(), "/about", t("metaTitle"), t("metaDescription"));
}

export default function AboutPage() {
  const { about } = useMessages();
  return <TextPage title={about.title} sections={about.sections} />;
}
