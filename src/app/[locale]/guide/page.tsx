import type { Metadata } from "next";
import { getLocale, getMessages } from "next-intl/server";
import { BreadcrumbJsonLd, JsonLd } from "@/components/json-ld";
import { container, primaryButton } from "@/components/styles";
import { Link } from "@/i18n/navigation";
import { loadGuide } from "@/lib/guide";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { title, description } = loadGuide(locale);
  return pageMetadata(locale, "/guide", title, description);
}

export default async function GuidePage() {
  const locale = await getLocale();
  const { nav, useCases } = await getMessages();
  const { title, description, html } = loadGuide(locale);
  const organization = { "@type": "Organization", name: site.name, url: site.url };

  return (
    <article className={`${container} max-w-3xl py-14 sm:py-20`}>
      <BreadcrumbJsonLd
        locale={locale}
        items={[
          { name: nav.home, path: "" },
          { name: nav.guide, path: "/guide" },
        ]}
      />
      <JsonLd
        data={{
          "@type": "Article",
          headline: title,
          description,
          url: absoluteUrl(locale, "/guide"),
          image: absoluteUrl(locale, "/opengraph-image"),
          inLanguage: locale,
          author: organization,
          publisher: organization,
        }}
      />
      <h1 className="text-3xl font-semibold text-balance sm:text-5xl">{title}</h1>
      {/* Our own text from content/guide, nothing in it comes from visitors. */}
      <div className="guide mt-8" dangerouslySetInnerHTML={{ __html: html }} />
      <Link href="/" className={`${primaryButton} mt-12`}>
        {useCases.tryIt}
      </Link>
    </article>
  );
}
