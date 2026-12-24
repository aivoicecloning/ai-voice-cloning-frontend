import type { Metadata } from "next";
import { useLocale, useMessages, useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { connection } from "next/server";
import { Suspense } from "react";
import { Faq } from "@/components/faq";
import { BreadcrumbJsonLd } from "@/components/json-ld";
import { card, container, secondaryButton } from "@/components/styles";
import { Features } from "@/features/pricing/features";
import { Packages } from "@/features/pricing/packages";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/seo";
import { getPackages } from "@/lib/server-api";
import { FREE_LIMITS } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("pricingPage");
  return pageMetadata(await getLocale(), "/pricing", t("metaTitle"), t("metaDescription"));
}

export default function PricingPage() {
  const locale = useLocale();
  const nav = useTranslations("nav");
  const t = useTranslations("pricing");
  const { pricingPage } = useMessages();

  return (
    <div className={`${container} py-14 sm:py-20`}>
      <BreadcrumbJsonLd
        locale={locale}
        items={[
          { name: nav("home"), path: "" },
          { name: nav("pricing"), path: "/pricing" },
        ]}
      />
      <h1 className="text-4xl font-semibold sm:text-5xl">{pricingPage.title}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">{pricingPage.lead}</p>
      <div className="mt-12 grid gap-4 lg:grid-cols-[1fr_3fr]">
        <div className={`${card} flex flex-col p-6`}>
          <h2 className="text-lg font-medium">{t("freeName")}</h2>
          <p className="mt-3 text-4xl font-semibold">{t("free")}</p>
          <p className="mt-3 mb-4">{t("freeTokens", { tokens: FREE_LIMITS.signUpTokens })}</p>
          <Features limits={FREE_LIMITS} isFree />
          <Link href="/" className={`${secondaryButton} mt-6 lg:mt-auto`}>
            {t("freeName")}
          </Link>
        </div>
        <div className={`${card} p-5 sm:p-6`}>
          <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-accent-soft" />}>
            <LoadedPackages />
          </Suspense>
        </div>
      </div>
      <section className="mt-20 max-w-3xl">
        <Faq items={pricingPage.faq} />
      </section>
    </div>
  );
}

async function LoadedPackages() {
  await connection();
  const t = await getTranslations("pricing");
  const packages = await getPackages().catch(() => null);
  return packages ? <Packages packages={packages} /> : <p className="text-muted">{t("loadFailed")}</p>;
}
