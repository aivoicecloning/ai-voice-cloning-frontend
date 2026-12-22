import { defineRouting } from "next-intl/routing";

/** To add a language, list it here and add its folder to messages/. */
export const routing = defineRouting({
  locales: ["en", "ru"],
  defaultLocale: "en",
  // English lives at the root: /pricing and /ru/pricing. The address alone decides the language, so a page is the same
  // for every visitor and search engine, and nobody is redirected.
  localePrefix: "as-needed",
  localeDetection: false,
  localeCookie: false,
  // The pages announce their translations themselves, see lib/seo.ts.
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];

export const LOCALE_NAMES: Record<Locale, string> = { en: "English", ru: "Русский" };
