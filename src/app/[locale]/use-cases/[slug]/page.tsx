import type { Metadata } from "next";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { BreadcrumbJsonLd } from "@/components/json-ld";
import { container, primaryButton } from "@/components/styles";
import { UseCaseScene } from "@/components/use-case-scene";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/seo";
import { USE_CASES, type UseCase } from "@/lib/use-cases";

type Props = PageProps<"/[locale]/use-cases/[slug]">;

export const generateStaticParams = () => USE_CASES.map((slug) => ({ slug }));

async function getUseCase(params: Props["params"]): Promise<UseCase> {
  const { slug } = await params;
  return USE_CASES.find((useCase) => useCase === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = await getUseCase(params);
  const t = await getTranslations(`useCases.items.${slug}`);
  const path = `/use-cases/${slug}`;
  return pageMetadata(await getLocale(), path, t("metaTitle"), t("metaDescription"), path);
}

export default async function UseCasePage({ params }: Props) {
  const slug = await getUseCase(params);
  const { nav, useCases } = await getMessages();
  const useCase = useCases.items[slug];

  return (
    <article className={`${container} py-14 sm:py-20`}>
      <BreadcrumbJsonLd
        locale={await getLocale()}
        items={[
          { name: nav.home, path: "" },
          { name: nav.useCases, path: "/use-cases" },
          { name: useCase.name, path: `/use-cases/${slug}` },
        ]}
      />
      <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
        <div>
          <Link href="/use-cases" className="text-muted hover:text-ink">
            {nav.useCases}
          </Link>
          <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">{useCase.title}</h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">{useCase.intro}</p>
          <Link href="/" className={`${primaryButton} mt-8`}>
            {useCases.tryIt}
          </Link>
        </div>
        <div>
          <UseCaseScene slug={slug} lines={useCase.scene} />
          <p className="mt-4 text-sm text-muted">{useCases.sceneNote}</p>
        </div>
      </div>

      <div className="mt-20 grid gap-10 md:grid-cols-3">
        {useCase.sections.map((section) => (
          <section key={section.title} className="border-t border-line pt-5">
            <h2 className="text-xl font-semibold">{section.title}</h2>
            <p className="mt-3 leading-relaxed text-muted">{section.text}</p>
          </section>
        ))}
      </div>

      <section className="mt-20 max-w-3xl">
        <h2 className="text-2xl font-semibold">{useCases.tipsTitle}</h2>
        <ul className="mt-5 grid gap-3 text-lg">
          {useCase.tips.map((tip) => (
            <li key={tip} className="border-s-2 border-accent ps-4">
              {tip}
            </li>
          ))}
        </ul>
      </section>

      <nav aria-label={useCases.otherTitle} className="mt-20">
        <h2 className="text-xl font-semibold">{useCases.otherTitle}</h2>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
          {USE_CASES.filter((other) => other !== slug).map((other) => (
            <li key={other}>
              <Link href={`/use-cases/${other}`} className="text-accent hover:underline">
                {useCases.items[other].name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
