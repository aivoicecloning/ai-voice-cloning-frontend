import type { Metadata } from "next";
import { useLocale, useTranslations } from "next-intl";
import { container } from "@/components/styles";
import type { LegalMessages } from "@/i18n/legal-messages";
import { getPathname, Link } from "@/i18n/navigation";
import { LOCALE_NAMES, routing, type Locale } from "@/i18n/routing";
import { LEGAL_DOCUMENTS, LEGAL_ONLY_LANGUAGES, LEGAL_PATHS, LEGAL_VERSION, type LegalDocument } from "@/lib/legal";
import { fillLegalDetails } from "@/lib/legal-details";
import { legalPath, pageMetadata } from "@/lib/seo";

type Props = {
  document: LegalDocument;
  messages: LegalMessages;
  /** The language of the document. The rest of the page may be in another one, see LEGAL_ONLY_LANGUAGES. */
  language: string;
};

export function legalMetadata(locale: Locale, { document, messages, language }: Props): Metadata {
  const { metaTitle, metaDescription } = messages[document];
  const path = LEGAL_PATHS[document];
  return language === locale
    ? pageMetadata(locale, path, metaTitle, metaDescription)
    : pageMetadata(routing.defaultLocale, legalPath(path, language), metaTitle, metaDescription);
}

export function LegalPage({ document, messages, language }: Props) {
  const locale = useLocale();
  const t = useTranslations("nav");
  const { title, sections } = messages[document];
  const date = new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" }).format(new Date(LEGAL_VERSION));
  const isTranslated = language !== locale;
  const link = "text-accent underline underline-offset-4";

  return (
    <article className={`${container} max-w-3xl py-14 sm:py-20`}>
      <div lang={language} dir={isTranslated ? "ltr" : undefined}>
        <h1 className="text-3xl font-semibold sm:text-5xl">{title}</h1>
        <p className="mt-4 text-muted">
          {messages.legal.updated.replace("{date}", () => date)}
        </p>
        {sections.map((section) => (
          <section key={section.title} className="mt-10">
            <h2 className="text-2xl font-semibold">{section.title}</h2>
            {section.text.split("\n").map((paragraph) => (
              <p key={paragraph} className="mt-3 text-lg leading-relaxed break-words text-muted">
                {fillLegalDetails(paragraph)}
              </p>
            ))}
            {"items" in section && section.items && (
              <ul className="mt-3 grid list-disc gap-2 ps-6 text-lg leading-relaxed text-muted marker:text-accent">
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <ul className="mt-14 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-6">
          {LEGAL_DOCUMENTS.filter((other) => other !== document).map((other) => (
            <li key={other}>
              <Link href={isTranslated ? legalPath(LEGAL_PATHS[other], language) : LEGAL_PATHS[other]} prefetch={false} className={link}>
                {messages[other].title}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <details className="mt-6">
        <summary className="w-fit text-muted">{t("language")}</summary>
        <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(8rem,1fr))] gap-2">
          {[...Object.entries(LOCALE_NAMES), ...Object.entries(LEGAL_ONLY_LANGUAGES)].map(([code, name]) => (
            <li key={code}>
              <a href={addressIn(code, document)} lang={code} aria-current={code === language ? "true" : undefined} className={link}>
                {name}
              </a>
            </li>
          ))}
        </ul>
      </details>
    </article>
  );
}

function addressIn(code: string, document: LegalDocument) {
  const path = LEGAL_PATHS[document];
  const locale = routing.locales.find((one) => one === code);
  return locale ? getPathname({ href: path, locale }) : legalPath(path, code);
}
