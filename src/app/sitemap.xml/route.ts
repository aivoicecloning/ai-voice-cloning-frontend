import { absoluteUrl } from "@/lib/seo";
import { SITEMAP_ENTRIES } from "@/lib/sitemap";
import { SITEMAP_STYLES_VERSION } from "@/lib/sitemap-styles";

/**
 * Written by hand instead of the sitemap.ts convention, which cannot attach a stylesheet for people. Links between
 * translations are in the pages themselves, here they would make thousands of lines.
 */
export function GET() {
  const urls = SITEMAP_ENTRIES.map(({ locale, path }) => `  <url><loc>${absoluteUrl(locale, path)}</loc></url>`);
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/css" href="/sitemap.css?v=${SITEMAP_STYLES_VERSION}"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
