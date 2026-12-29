import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { card, container } from "@/components/styles";
import { pageMetadata } from "@/lib/seo";
import { extension } from "@/lib/site";
import { UninstallForm } from "./uninstall-form";

const { name, storeUrl } = extension;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("uninstall");
  return {
    ...pageMetadata(await getLocale(), "/uninstall", t("metaTitle"), t("metaDescription", { name })),
    robots: { index: false, follow: true },
  };
}

/** Chrome opens it after the extension has been removed. */
export default function UninstallPage() {
  const t = useTranslations("uninstall");
  return (
    <div className={`${container} grid items-start gap-10 py-14 sm:py-20 md:grid-cols-2`}>
      <div>
        <p className="font-medium text-accent">{name}</p>
        <h1 className="mt-3 text-3xl font-semibold sm:text-5xl">{t("title")}</h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">{t("lead", { name })}</p>
      </div>
      <div className={`${card} p-6 sm:p-8`}>
        <UninstallForm
          texts={{ question: t("question", { name }), placeholder: t("placeholder"), send: t("send"), clear: t("clear") }}
        >
          <h2 className="text-2xl font-semibold">{t("thanks")}</h2>
          <p className="mt-3 leading-relaxed text-muted">{t("thanksText")}</p>
          <a href={storeUrl} target="_blank" rel="noopener" className="mt-5 inline-block text-accent underline underline-offset-4">
            {t("store", { name })}
          </a>
        </UninstallForm>
      </div>
    </div>
  );
}
