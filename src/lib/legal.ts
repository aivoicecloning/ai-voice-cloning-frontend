/** The date of the documents. An order remembers which ones the buyer has agreed to, so it changes together with them. */
export const LEGAL_VERSION = "2026-12-28";

export const LEGAL_DOCUMENTS = ["terms", "acceptableUse", "refund", "privacy"] as const;
export type LegalDocument = (typeof LEGAL_DOCUMENTS)[number];

export const LEGAL_PATHS = {
  terms: "/terms",
  acceptableUse: "/acceptable-use",
  refund: "/refund",
  privacy: "/privacy",
} as const satisfies Record<LegalDocument, string>;

/**
 * Languages that only the documents are translated into. The site itself is not, because voices do not speak them.
 * Their addresses look like /terms/cs.
 */
export const LEGAL_ONLY_LANGUAGES = {
  cs: "Čeština",
  et: "Eesti",
  hr: "Hrvatski",
  lv: "Latviešu",
  lt: "Lietuvių",
  hu: "Magyar",
  ro: "Română",
  sk: "Slovenčina",
  sl: "Slovenščina",
  bg: "Български",
  sr: "Српски",
  uk: "Українська",
} as const;

export type LegalOnlyLanguage = keyof typeof LEGAL_ONLY_LANGUAGES;

export const isLegalOnlyLanguage = (language: string): language is LegalOnlyLanguage =>
  Object.hasOwn(LEGAL_ONLY_LANGUAGES, language);
