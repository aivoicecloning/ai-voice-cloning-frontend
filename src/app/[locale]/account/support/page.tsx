import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SupportForm } from "@/features/portal/support-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("portal");
  return { title: t("support") };
}

export default function SupportPage() {
  return <SupportForm />;
}
