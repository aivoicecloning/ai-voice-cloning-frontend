import type { Metadata } from "next";
import { useMessages } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { TextPage } from "@/components/text-page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("refund");
  return pageMetadata(await getLocale(), "/refund", t("metaTitle"), t("metaDescription"));
}

export default function RefundPage() {
  const { refund } = useMessages();
  return <TextPage title={refund.title} sections={refund.sections} />;
}
