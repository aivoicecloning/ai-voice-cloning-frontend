"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { planNameOf } from "@/features/pricing/plans";
import { isKnownToBrowsers } from "@/i18n/browser-support";
import { api, type Subscription as Details } from "@/lib/api";
import { useErrorText } from "@/lib/use-error-text";
import { useSession } from "./session";

type PlanName = Parameters<ReturnType<typeof useTranslations<"pricing.packages">>>[0];

/** What the person is subscribed to, until when, and how to stop paying. */
export function Subscription({ packageId, monthlyTokens, paidUntil, isCanceled }: Details) {
  const t = useTranslations("account");
  const tPricing = useTranslations("pricing");
  const tPlan = useTranslations("pricing.packages");
  const locale = useLocale();
  const errorText = useErrorText();
  const { refresh } = useSession();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  const name = planNameOf(packageId) as PlanName;
  const date = new Intl.DateTimeFormat(isKnownToBrowsers(locale) ? locale : "en", { dateStyle: "medium" }).format(
    new Date(paidUntil),
  );

  async function cancel() {
    if (!window.confirm(t("cancelConfirm", { date }))) return;
    setIsBusy(true);
    setError(undefined);
    try {
      await api.cancelSubscription();
      await refresh();
    } catch (reason) {
      setError(reason);
    }
    setIsBusy(false);
  }

  return (
    <div className="border-t border-line pt-3 text-[15px]">
      <p className="font-medium">{tPlan.has(name) ? tPlan(name) : name}</p>
      <p>{tPricing("tokensPerMonth", { tokens: monthlyTokens })}</p>
      <p className="text-sm text-muted">{t(isCanceled ? "worksUntil" : "renews", { date })}</p>
      {!isCanceled && (
        <button
          type="button"
          onClick={() => void cancel()}
          disabled={isBusy}
          className="mt-1 text-sm text-muted underline underline-offset-2 hover:text-ink disabled:opacity-50"
        >
          {t("cancelSubscription")}
        </button>
      )}
      {error !== undefined && (
        <p role="alert" className="mt-1 text-sm text-record">
          {errorText(error)}
        </p>
      )}
    </div>
  );
}
