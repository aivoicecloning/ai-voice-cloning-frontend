import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Subscriptions } from "@/features/portal/subscriptions";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("portal");
  return { title: t("subscriptions") };
}

export default function SubscriptionsPage() {
  return <Subscriptions />;
}
