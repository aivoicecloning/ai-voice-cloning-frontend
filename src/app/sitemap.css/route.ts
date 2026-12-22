import { LOCALE_NAMES, routing } from "@/i18n/routing";
import { PUBLIC_PATHS } from "@/lib/seo";
import { drawBranches, SITEMAP_ENTRIES } from "@/lib/sitemap";

const BASE = `
urlset { display: block; padding: 2rem; color-scheme: light dark; background: Canvas; color: CanvasText;
  font: 1rem/1.75 ui-monospace, Consolas, Menlo, monospace; }
url { display: block; white-space: nowrap; }
loc::before { white-space: pre; opacity: 0.5; }
url::before { display: block; margin-top: 1.5rem; font-weight: bold; }
`;

/** Shows the sitemap as a tree in a browser. The XML itself has to stay flat, that is its standard. */
export function GET() {
  const branches = drawBranches(PUBLIC_PATHS);
  const lines = SITEMAP_ENTRIES.map(
    (_, index) => `url:nth-child(${index + 1}) loc::before { content: "${branches[index % branches.length]}"; }`,
  );
  const titles = routing.locales.map(
    (locale, index) =>
      `url:nth-child(${index * PUBLIC_PATHS.length + 1})::before { content: "${LOCALE_NAMES[locale]}"; }`,
  );
  return new Response([BASE, ...titles, ...lines].join("\n"), {
    headers: { "Content-Type": "text/css; charset=utf-8" },
  });
}
