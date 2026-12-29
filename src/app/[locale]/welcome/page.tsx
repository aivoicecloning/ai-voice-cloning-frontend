import type { Metadata } from "next";
import { useTranslations } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { Icon } from "@/components/icons";
import { container, primaryButton } from "@/components/styles";
import { Link } from "@/i18n/navigation";
import { pageMetadata } from "@/lib/seo";
import { extension } from "@/lib/site";
import { AppPicture } from "./app-picture";
import { Confetti } from "./confetti";
import { PinPicture } from "./pin-picture";

const { name } = extension;

/** The other extensions of the same author. */
const OTHERS = [
  { name: "NotebookLM AI Sidebar", url: "https://aisidebar.app/", image: "/promo/notebooklm-ai-sidebar.webp" },
  { name: "YT Transcript", url: "https://tuscript.com/", image: "/promo/yt-transcript.webp" },
];
const SOURCE = "?utm_source=aivoicecloning-welcome&utm_medium=card&utm_campaign=crosspromo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("welcome");
  return {
    ...pageMetadata(await getLocale(), "/welcome", t("metaTitle"), t("metaDescription", { name })),
    robots: { index: false, follow: true },
  };
}

/** The extension opens it after it has been installed. */
export default function WelcomePage() {
  const t = useTranslations("welcome");
  return (
    <div className={`${container} py-12 sm:py-16`}>
      <Confetti />
      <h1 className="text-center text-3xl font-semibold sm:text-5xl">
        <span aria-hidden>🎉</span> {t("title", { name })} <span aria-hidden>🎉</span>
      </h1>

      <Step
        number={
          <>
            1<Icon name="arrow" className="size-4 rtl:-scale-x-100" />2
          </>
        }
        title={t("pin", { name })}
      >
        <PinPicture />
      </Step>
      <Step number="3" title={t("ready")}>
        <p className="text-center">
          <Link href="/app" target="_blank" className={`${primaryButton} min-h-13 px-8 text-lg`}>
            {t("open", { name })}
            <Icon name="arrow" className="size-5 rtl:-scale-x-100" />
          </Link>
        </p>
      </Step>
      <Step number="4" title={t("generate")}>
        <AppPicture />
      </Step>

      <section className="mt-20">
        <h2 className="text-center text-2xl font-semibold">{t("others")}</h2>
        <p className="mt-2 text-center text-muted">{t("othersLead", { name })}</p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {OTHERS.map((other) => (
            <a
              key={other.name}
              href={other.url + SOURCE}
              target="_blank"
              rel="noopener"
              className="overflow-hidden rounded-2xl border border-line transition hover:-translate-y-1 hover:border-accent hover:shadow-xl"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- ready in the size it is shown in */}
              <img src={other.image} alt={other.name} width={960} height={540} loading="lazy" className="w-full" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

function Step({ number, title, children }: { number: ReactNode; title: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="mb-5 flex items-center gap-3 text-xl font-semibold sm:text-2xl">
        <span className="flex h-10 min-w-10 shrink-0 items-center justify-center gap-0.5 rounded-xl bg-marker px-2.5 text-base font-bold text-on-marker">
          {number}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}
