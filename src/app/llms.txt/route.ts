import { loadMessages } from "@/i18n/messages";
import { routing } from "@/i18n/routing";
import { loadGuide } from "@/lib/guide";
import { absoluteUrl } from "@/lib/seo";
import { site } from "@/lib/site";
import { USE_CASES } from "@/lib/use-cases";

/** A short map of the site for language models, see llmstxt.org. */
export async function GET() {
  const locale = routing.defaultLocale;
  const { home, pricingPage, useCases, about, portal } = await loadMessages(locale);
  const guide = loadGuide(locale);
  const link = (title: string, path: string, text: string) => `- [${title}](${absoluteUrl(locale, path)}): ${text}`;

  const body = [
    `# ${site.name}`,
    `> ${home.metaDescription}`,
    "## Pages",
    [
      link(home.metaTitle, "", home.lead),
      link(pricingPage.metaTitle, "/pricing", pricingPage.metaDescription),
      link(guide.title, "/guide", guide.description),
      link("Voice Cloning REST API and MCP", "/developers", portal.developers),
      link(about.metaTitle, "/about", about.metaDescription),
    ].join("\n"),
    "## Use cases",
    USE_CASES.map((slug) => {
      const { name, metaDescription } = useCases.items[slug];
      return link(name, `/use-cases/${slug}`, metaDescription);
    }).join("\n"),
    "## Questions",
    home.faq.map(({ question, answer }) => `### ${question}\n${answer}`).join("\n\n"),
  ].join("\n\n");

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
