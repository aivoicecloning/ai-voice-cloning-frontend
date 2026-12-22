import { absoluteUrl, languageAlternates } from "@/lib/seo";
import { SITEMAP_ENTRIES } from "@/lib/sitemap";

/** Written by hand instead of the sitemap.ts convention, which cannot attach a stylesheet for people. */
export function GET() {
  const urls = SITEMAP_ENTRIES.map(({ locale, path }) => {
    const alternates = Object.entries(languageAlternates(path)).map(
      ([language, url]) => `    <xhtml:link rel="alternate" hreflang="${language}" href="${url}"/>`,
    );
    return ["  <url>", `    <loc>${absoluteUrl(locale, path)}</loc>`, ...alternates, "  </url>"].join("\n");
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<?xml-stylesheet type="text/css" href="/sitemap.css"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
