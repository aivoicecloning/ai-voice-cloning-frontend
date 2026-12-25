import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ApiKeys } from "@/features/portal/api-keys";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("portal");
  return { title: t("keys") };
}

export default function KeysPage() {
  return <ApiKeys />;
}
