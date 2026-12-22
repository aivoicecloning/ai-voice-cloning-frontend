import { defineRouting } from "next-intl/routing";

/** To add a language, list it here and add its folder to messages/. */
export const routing = defineRouting({
  locales: ["en", "ru"],
  defaultLocale: "en",
  // The pages announce their translations themselves, see lib/seo.ts.
  alternateLinks: false,
});

export type Locale = (typeof routing.locales)[number];

export const LOCALE_NAMES: Record<Locale, string> = { en: "English", ru: "Русский" };
