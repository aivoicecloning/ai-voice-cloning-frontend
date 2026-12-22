"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_NAMES, routing, type Locale } from "@/i18n/routing";

export function LocaleSwitch() {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <select
      aria-label={t("language")}
      value={locale}
      onChange={(event) => router.replace(pathname, { locale: event.target.value as Locale, scroll: false })}
      className="field-sizing-content h-10 max-w-24 rounded-xl bg-transparent px-1 sm:max-w-28 sm:px-2 text-[15px] text-muted transition-colors hover:text-ink"
    >
      {routing.locales.map((value) => (
        <option key={value} value={value} className="bg-surface text-ink">
          {LOCALE_NAMES[value]}
        </option>
      ))}
    </select>
  );
}
