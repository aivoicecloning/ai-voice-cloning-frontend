import type { Metadata } from "next";
import { useLocale, useMessages, useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { BreadcrumbJsonLd } from "@/components/json-ld";
import { card, container } from "@/components/styles";
import { Voiceprint } from "@/components/voiceprint";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/seo";
import { USE_CASES } from "@/lib/use-cases";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("useCases");
  return pageMetadata(await getLocale(), "/use-cases", t("metaTitle"), t("metaDescription"));
}

export default function UseCasesPage() {
  const locale = useLocale();
  const nav = useTranslations("nav");
  const { useCases } = useMessages();

  return (
    <div className={`${container} py-14 sm:py-20`}>
      <BreadcrumbJsonLd
        locale={locale}
        items={[
          { name: nav("home"), path: "" },
          { name: nav("useCases"), path: "/use-cases" },
        ]}
      />
      <h1 className="text-4xl font-semibold sm:text-5xl">{useCases.title}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">{useCases.lead}</p>
      <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {USE_CASES.map((slug) => (
          <li key={slug} className={`${card} relative p-6 transition-colors hover:border-accent`}>
            <Voiceprint seed={slug} className="h-8 text-accent" />
            <h2 className="mt-5 text-xl font-semibold">
              <Link href={`/use-cases/${slug}`} className="after:absolute after:inset-0">
                {useCases.items[slug].name}
              </Link>
            </h2>
            <p className="mt-2 leading-relaxed text-muted">{useCases.items[slug].summary}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
