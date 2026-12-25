"use client";

import { useLocale, useTranslations } from "next-intl";
import { getPathname, usePathname } from "@/i18n/navigation";
import { LOCALE_NAMES, routing } from "@/i18n/routing";
import { keepUnfinished } from "@/lib/unfinished";
import { Icon } from "./icons";

/** The list in the header is not made of links, and search engines follow only links. */
export function LanguageLinks({ className }: { className: string }) {
  const t = useTranslations("nav");
  const current = useLocale();
  const pathname = usePathname();

  return (
    <details>
      <summary className={`${className} flex w-fit cursor-pointer items-center gap-1 [&::-webkit-details-marker]:hidden`}>
        {t("language")}
        <Icon name="chevron" className="size-3.5" />
      </summary>
      <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-2">
        {routing.locales.map((locale) => (
          <li key={locale}>
            <a
              href={getPathname({ href: pathname, locale })}
              lang={locale}
              hrefLang={locale}
              aria-current={locale === current ? "true" : undefined}
              onClick={keepUnfinished}
              className={className}
            >
              {LOCALE_NAMES[locale]}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}
