import { defineRouting } from "next-intl/routing";

/** To add a language, name it here and add its folder to messages/. */
export const LOCALE_NAMES = {
  en: "English",
  da: "Dansk",
  de: "Deutsch",
  es: "Español",
  tl: "Filipino",
  fr: "Français",
  id: "Indonesia",
  it: "Italiano",
  sw: "Kiswahili",
  ms: "Melayu",
  nl: "Nederlands",
  no: "Norsk",
  pl: "Polski",
  pt: "Português",
  fi: "Suomi",
  sv: "Svenska",
  vi: "Tiếng Việt",
  tr: "Türkçe",
  el: "Ελληνικά",
  ru: "Русский",
  he: "עברית",
  ar: "العربية",
  hi: "हिन्दी",
  th: "ไทย",
  lo: "ລາວ",
  my: "မြန်မာ",
  km: "ខ្មែរ",
  ko: "한국어",
  ja: "日本語",
  zh: "中文",
} as const;

export type Locale = keyof typeof LOCALE_NAMES;

export const routing = defineRouting({
  locales: Object.keys(LOCALE_NAMES) as Locale[],
  defaultLocale: "en",
  // English lives at the root: /pricing and /ru/pricing. The address alone decides the language, so a page is the same
  // for every visitor and search engine, and nobody is redirected.
  localePrefix: "as-needed",
  localeDetection: false,
  localeCookie: false,
  // The pages announce their translations themselves, see lib/seo.ts.
  alternateLinks: false,
});

const RIGHT_TO_LEFT: readonly Locale[] = ["ar", "he"];

export const directionOf = (locale: Locale) => (RIGHT_TO_LEFT.includes(locale) ? "rtl" : "ltr");
