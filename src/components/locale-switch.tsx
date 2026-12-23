"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { LOCALE_NAMES, routing, type Locale } from "@/i18n/routing";
import { Icon } from "./icons";

/** The short one shows only the code of the language: the real list lies over it, invisible. */
export function LocaleSwitch({ isShort = false }: { isShort?: boolean }) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();

  const list = (
    <select
      aria-label={t("language")}
      value={locale}
      onChange={(event) => router.replace(pathname, { locale: event.target.value as Locale, scroll: false })}
      className={
        isShort
          ? "absolute inset-0 w-full cursor-pointer opacity-0"
          : "field-sizing-content h-10 max-w-24 rounded-xl bg-transparent px-1 sm:max-w-28 sm:px-2 text-[15px] text-muted transition-colors hover:text-ink"
      }
    >
      {routing.locales.map((value) => (
        <option key={value} value={value} className="bg-surface text-ink">
          {LOCALE_NAMES[value]}
        </option>
      ))}
    </select>
  );
  if (!isShort) return list;

  return (
    <span className="relative flex h-9 items-center gap-1 rounded-lg border border-line px-2 text-[15px] text-muted transition-colors hover:border-accent hover:text-ink has-focus-visible:outline-2 has-focus-visible:outline-accent">
      <span aria-hidden className="capitalize">
        {locale}
      </span>
      <Icon name="chevron" className="size-3.5" />
      {list}
    </span>
  );
}
