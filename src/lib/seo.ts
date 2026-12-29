import type { Metadata } from "next";
import { routing, type Locale } from "@/i18n/routing";
import { LEGAL_ONLY_LANGUAGES, LEGAL_PATHS } from "./legal";
import { site } from "./site";
import { USE_CASES } from "./use-cases";

/** Public pages, without the language prefix. The home page is an empty string. */
export const PUBLIC_PATHS = [
  "",
  "/pricing",
  "/use-cases",
  ...USE_CASES.map((slug) => `/use-cases/${slug}`),
  "/guide",
  "/developers",
  "/about",
  ...Object.values(LEGAL_PATHS),
];

/** The address of a document in a language that the rest of the site does not have. */
export const legalPath = (path: string, language: string) => `${path}/${language}`;

const languagePrefix = (locale: Locale) => (locale === routing.defaultLocale ? "" : `/${locale}`);

export const absoluteUrl = (locale: Locale, path: string) => `${site.url}${languagePrefix(locale)}${path}`;

function languageAlternates(path: string): Record<string, string> {
  const legal = Object.values(LEGAL_PATHS).find((one) => path === one || path.startsWith(`${one}/`));
  if (legal) path = legal;
  const extra = legal ? Object.keys(LEGAL_ONLY_LANGUAGES) : [];
  return {
    ...Object.fromEntries(extra.map((language) => [language, absoluteUrl(routing.defaultLocale, legalPath(path, language))])),
    ...Object.fromEntries(routing.locales.map((locale) => [locale, absoluteUrl(locale, path)])),
    "x-default": absoluteUrl(routing.defaultLocale, path),
  };
}

/** @param imagePath the page whose opengraph-image is shown, the home page unless the page has its own. */
export function pageMetadata(
  locale: Locale,
  path: string,
  title: string,
  description: string,
  imagePath = "",
): Metadata {
  // Has to be repeated here: the openGraph object of a page replaces the inherited one completely.
  const images = [{ url: absoluteUrl(locale, `${imagePath}/opengraph-image`), width: 1200, height: 630, alt: title }];
  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(locale, path), languages: languageAlternates(path) },
    openGraph: {
      title,
      description,
      url: absoluteUrl(locale, path),
      siteName: site.name,
      locale,
      type: "website",
      images,
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
