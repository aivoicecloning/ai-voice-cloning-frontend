import { useTranslations } from "next-intl";
import { container, primaryButton } from "@/components/styles";
import { Link } from "@/i18n/navigation";

export default function NotFound() {
  const t = useTranslations("notFound");
  return (
    <div className={`${container} py-28 text-center`}>
      <h1 className="text-4xl font-semibold">{t("title")}</h1>
      <p className="mt-3 text-lg text-muted">{t("text")}</p>
      <Link href="/" className={`${primaryButton} mt-8`}>
        {t("home")}
      </Link>
    </div>
  );
}
