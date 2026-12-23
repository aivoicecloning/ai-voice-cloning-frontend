"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_NAMES, routing, type Locale } from "@/i18n/routing";
import { Icon } from "./icons";

/** The real list lies over the name of the language, invisible. On phones and in the web app only the code is shown. */
export function LocaleSwitch({ isShort = false }: { isShort?: boolean }) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  return (
    <span
      className={`relative flex shrink-0 items-center gap-1 text-[15px] text-muted transition-colors hover:text-ink has-focus-visible:outline-2 has-focus-visible:outline-accent ${isShort ? "h-9 rounded-lg border border-line px-2 hover:border-accent" : "h-10 rounded-xl px-1 sm:px-2"}`}
    >
      <span aria-hidden className={`capitalize ${isShort ? "" : "md:hidden"}`}>
        {locale}
      </span>
      {!isShort && (
        <span aria-hidden className="max-md:hidden">
          {LOCALE_NAMES[locale]}
        </span>
      )}
      <Icon name="chevron" className="size-3.5" />
      <select
        aria-label={t("language")}
        value={locale}
        onChange={(event) => router.replace(pathname, { locale: event.target.value as Locale, scroll: false })}
        className="absolute inset-0 w-full cursor-pointer opacity-0"
      >
        {routing.locales.map((value) => (
          <option key={value} value={value} className="bg-surface text-ink">
            {LOCALE_NAMES[value]}
          </option>
        ))}
      </select>
    </span>
  );
}
