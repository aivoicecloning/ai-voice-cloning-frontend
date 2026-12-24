import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Marked } from "marked";
import type { Locale } from "@/i18n/routing";
import { site } from "./site";

/** The guide ends with notes about its repository, the page shows only the sections before them. */
const SECTIONS = 10;
const DESCRIPTION_LIMIT = 178;

/** The same addresses of headings as on GitHub, the table of contents relies on them. */
const headingId = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, "")
    .replaceAll(" ", "-");

const marked = new Marked({
  renderer: {
    heading({ tokens, depth, text }) {
      return `<h${depth} id="${headingId(text)}">${this.parser.parseInline(tokens)}</h${depth}>`;
    },
    link({ href, tokens }) {
      const address = href.startsWith(site.url) ? href.slice(site.url.length) || "/" : href;
      return `<a href="${address}">${this.parser.parseInline(tokens)}</a>`;
    },
    checkbox: () => "",
  },
  hooks: {
    postprocess: (html) => html.replaceAll("<table>", '<div class="scrollable"><table>').replaceAll("</table>", "</table></div>"),
  },
});

/** As many whole sentences as a search result can show. */
function shorten(text: string) {
  const sentences = text.match(/.+?(?:[.।။។](?=\s|$)|。|$)\s*/gu) ?? [text];
  let short = sentences[0];
  for (const sentence of sentences.slice(1)) {
    if ((short + sentence).trimEnd().length > DESCRIPTION_LIMIT) break;
    short += sentence;
  }
  return short.trimEnd();
}

/**
 * content/guide holds unchanged copies of the files from the guide repository.
 * They start with a title, links to other languages, an introduction, a note about the authors and the contents.
 */
export function parseGuide(source: string) {
  const [heading, , intro, , contents, ...rest] = source.replaceAll("\r\n", "\n").split(/\n{2,}/);
  const sections = rest.join("\n\n").split(/^(?=## )/m).slice(0, SECTIONS);
  return {
    title: heading.replace(/^# /, ""),
    description: shorten(intro.replaceAll("\n", " ")),
    html: marked.parse([intro, contents, ...sections].join("\n\n"), { async: false }),
  };
}

export const loadGuide = (locale: Locale) =>
  parseGuide(readFileSync(join(process.cwd(), "content/guide", `${locale}.md`), "utf8"));
