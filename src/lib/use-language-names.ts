import { useLocale } from "next-intl";
import { useMemo } from "react";

/** Names of languages in the language of the interface, starting with a capital letter. */
export function useLanguageNames() {
  const locale = useLocale();
  return useMemo(() => {
    const names = new Intl.DisplayNames([locale], { type: "language" });
    const nameOf = (code: string) => {
      const name = names.of(code) ?? code;
      return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
    };
    const sort = (codes: string[]) => codes.toSorted((a, b) => nameOf(a).localeCompare(nameOf(b), locale));
    return { nameOf, sort };
  }, [locale]);
}
