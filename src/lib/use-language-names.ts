import { hasLocale, useLocale } from "next-intl";
import { useMemo } from "react";
import { isKnownToBrowsers } from "@/i18n/browser-support";
import { LOCALE_NAMES, routing } from "@/i18n/routing";

const ownNameOf = (code: string) => (hasLocale(routing.locales, code) ? LOCALE_NAMES[code] : code);

/** Names of languages in the language of the interface, starting with a capital letter. */
export function useLanguageNames() {
  const locale = useLocale();
  return useMemo(() => {
    const names = isKnownToBrowsers(locale) ? new Intl.DisplayNames([locale], { type: "language" }) : undefined;
    const nameOf = (code: string) => {
      const name = names?.of(code) ?? ownNameOf(code);
      return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
    };
    const sort = (codes: string[]) => codes.toSorted((a, b) => nameOf(a).localeCompare(nameOf(b), locale));
    return { nameOf, sort };
  }, [locale]);
}
