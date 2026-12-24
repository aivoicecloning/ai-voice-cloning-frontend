import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { container } from "@/components/styles";
import { SupportMessages } from "@/features/admin/support-messages";
import { Summary } from "@/features/admin/summary";

export const metadata: Metadata = { robots: { index: false } };

export default function AdminPage() {
  const t = useTranslations("admin");
  return (
    <div className={`${container} py-14`}>
      <h1 className="text-4xl font-semibold">{t("title")}</h1>
      <Summary />
      <SupportMessages />
    </div>
  );
}
