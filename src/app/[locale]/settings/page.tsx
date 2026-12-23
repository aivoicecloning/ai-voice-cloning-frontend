import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { container } from "@/components/styles";
import { AccountSettings } from "@/features/session/account-settings";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("account");
  return { title: t("settings"), robots: { index: false } };
}

export default function SettingsPage() {
  const t = useTranslations("account");
  return (
    <div className={`${container} min-h-[70dvh] py-14`}>
      <h1 className="text-4xl font-semibold">{t("settings")}</h1>
      <AccountSettings />
    </div>
  );
}
