import type { Locale } from "./routing";

const UNKNOWN_TO_BROWSERS: readonly Locale[] = ["km", "lo", "my"];

/**
 * Chrome knows no number formats and no language names in some languages. The server knows them, and a page that differs
 * between the two breaks. The messages of these languages do not format numbers for the same reason.
 */
export const isKnownToBrowsers = (locale: Locale) => !UNKNOWN_TO_BROWSERS.includes(locale);
