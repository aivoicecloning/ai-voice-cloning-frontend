import { createHash } from "node:crypto";
import { LOCALE_NAMES, routing } from "@/i18n/routing";
import { drawBranches, SITEMAP_ENTRIES } from "./sitemap";

const BASE = `
urlset { display: block; padding: 2rem; color-scheme: light dark; background: Canvas; color: CanvasText;
  font: 1rem/1.75 ui-monospace, Consolas, Menlo, monospace; }
url { display: block; white-space: nowrap; }
loc::before { white-space: pre; opacity: 0.5; }
url::before { display: block; margin-top: 1.5rem; font-weight: bold; }
`;

function drawTree(): string {
  const branches = routing.locales.flatMap((locale) =>
    drawBranches(SITEMAP_ENTRIES.filter((entry) => entry.locale === locale).map(({ path }) => path)),
  );
  const lines = branches.map((branch, index) => `url:nth-child(${index + 1}) loc::before { content: "${branch}"; }`);
  const titles = routing.locales.map((locale) => {
    const first = SITEMAP_ENTRIES.findIndex((entry) => entry.locale === locale);
    return `url:nth-child(${first + 1})::before { content: "${LOCALE_NAMES[locale]}"; }`;
  });
  return [BASE, ...titles, ...lines].join("\n");
}

/** Shows the sitemap as a tree in a browser. The XML itself has to stay flat, that is its standard. */
export const SITEMAP_STYLES = drawTree();

/** Caches in front of the site keep the file for hours, a new address makes them load the new one. */
export const SITEMAP_STYLES_VERSION = createHash("sha256").update(SITEMAP_STYLES).digest("hex").slice(0, 8);
