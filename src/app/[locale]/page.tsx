import type { Metadata } from "next";
import { useLocale, useMessages, useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Faq } from "@/components/faq";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { StepPicture } from "@/components/step-picture";
import { container } from "@/components/styles";
import { UseCaseScene } from "@/components/use-case-scene";
import { QuickStudio } from "@/features/studio/quick-studio";
import { Link } from "@/i18n/navigation";
import { loadGuide } from "@/lib/guide";
import { absoluteUrl, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import { USE_CASES } from "@/lib/use-cases";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("home");
  return pageMetadata(await getLocale(), "", t("metaTitle"), t("metaDescription"));
}

export default function HomePage() {
  const locale = useLocale();
  const t = useTranslations("home");
  const { home, useCases } = useMessages();

  return (
    <>
      <JsonLd
        data={{
          "@type": "SoftwareApplication",
          name: site.name,
          description: t("metaDescription"),
          url: absoluteUrl(locale, ""),
          applicationCategory: "MultimediaApplication",
          operatingSystem: "Web",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        }}
      />

      <div className={`${container} pt-6`}>
        <QuickStudio>
          <h1 className="text-center text-4xl font-semibold sm:text-6xl">
            <span className="mb-3 block text-lg font-medium text-accent sm:text-xl">{t("keyword")}</span> {t("title")}
          </h1>
          <p className="mx-auto mt-4 max-w-5xl text-center text-lg text-balance text-muted sm:text-xl">{t("lead")}</p>
        </QuickStudio>
      </div>

      <section id="how-it-works" className={`${container} pt-28`}>
        <h2 className="text-3xl font-semibold sm:text-4xl">{t("howTitle")}</h2>
        <ol className="mt-10 grid gap-10 md:grid-cols-3">
          {home.steps.map((step, index) => (
            <li key={step.title}>
              <StepPicture step={index} />
              <span className="mt-5 block text-muted tabular-nums">{index + 1}</span>
              <h3 className="mt-1 text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
        <Link href="/guide" className="mt-10 inline-flex items-center gap-2 font-medium text-accent hover:underline">
          {loadGuide(locale).title}
          <Icon name="arrow" className="size-4 shrink-0 rtl:-scale-x-100" />
        </Link>
      </section>

      <section className={`${container} pt-28`}>
        <h2 className="text-3xl font-semibold sm:text-4xl">{t("useCasesTitle")}</h2>
        <p className="mt-4 max-w-2xl text-lg text-muted">{useCases.sceneNote}</p>
        <div className="mt-12 grid gap-20">
          {USE_CASES.map((slug) => {
            const { name, summary, scene } = useCases.items[slug];
            return (
              <article key={slug} className="group grid items-center gap-8 md:grid-cols-2 md:gap-16">
                <div className="group-even:md:order-2">
                  <UseCaseScene slug={slug} lines={scene} />
                </div>
                <div>
                  <h3 className="text-2xl font-semibold sm:text-3xl">{name}</h3>
                  <p className="mt-3 text-lg leading-relaxed text-muted">{summary}</p>
                  <Link
                    href={`/use-cases/${slug}`}
                    className="mt-5 inline-flex items-center gap-2 font-medium text-accent hover:underline"
                  >
                    {t("useCaseMore")}
                    <span className="sr-only">: {name}</span>
                    <Icon name="arrow" className="size-4 rtl:-scale-x-100" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className={`${container} pt-28`}>
        <h2 className="text-3xl font-semibold sm:text-4xl">{t("detailsTitle")}</h2>
        <div className="mt-10 grid gap-10 md:grid-cols-2 lg:grid-cols-3">
          {home.details.map(({ title, text }) => (
            <div key={title}>
              <h3 className="text-xl font-semibold">{title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="faq" className={`${container} pt-28`}>
        <h2 className="mb-8 text-3xl font-semibold sm:text-4xl">{t("faqTitle")}</h2>
        <Faq items={home.faq} />
      </section>
    </>
  );
}
