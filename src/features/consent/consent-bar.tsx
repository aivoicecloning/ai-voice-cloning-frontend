"use client";

import { useTranslations } from "next-intl";
import { Icon } from "@/components/icons";
import { iconButton, secondaryButton } from "@/components/styles";
import { Link } from "@/i18n/navigation";
import { closeConsent, saveChoice, useConsent } from "./consent";

/** Both answers look the same, so that neither is suggested. */
export function ConsentBar() {
  const t = useTranslations("consent");
  const tNav = useTranslations("nav");
  const tDialog = useTranslations("dialog");
  const { isAsked, canClose, choice } = useConsent();
  if (!isAsked) return null;

  return (
    <section
      aria-label={t("title")}
      className="fixed inset-x-3 bottom-3 z-30 mx-auto max-h-[60dvh] max-w-2xl overflow-y-auto rounded-2xl border border-line bg-surface p-4 shadow-xl sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-lg font-semibold">{t("title")}</h2>
        {canClose && (
          <button type="button" onClick={closeConsent} aria-label={tDialog("close")} className={`${iconButton} -my-2 -me-2 shrink-0`}>
            <Icon name="close" />
          </button>
        )}
      </div>
      <p className="mt-1.5 text-[15px] text-muted">
        {t("text")}{" "}
        <Link href="/privacy" prefetch={false} className="text-accent underline underline-offset-2">
          {tNav("privacy")}
        </Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {([true, false] as const).map((answer) => (
          <button
            key={String(answer)}
            type="button"
            aria-pressed={choice === undefined ? undefined : choice === answer}
            onClick={() => saveChoice(answer)}
            className={`${secondaryButton} px-3! aria-pressed:border-accent aria-pressed:bg-accent-soft`}
          >
            {t(answer ? "accept" : "decline")}
          </button>
        ))}
      </div>
    </section>
  );
}
