"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { secondaryButton } from "@/components/styles";
import { planNameOf } from "@/features/pricing/plans";
import { isKnownToBrowsers } from "@/i18n/browser-support";
import { useBillingApi } from "@/lib/client-services";
import type { Subscription as Details } from "@/lib/models";
import { useErrorText } from "@/lib/use-error-text";
import { useSession } from "./session";

type PlanName = Parameters<ReturnType<typeof useTranslations<"pricing.packages">>>[0];

/** What the person is subscribed to and until when. In the personal account also how to stop paying. */
export function Subscription({ packageId, monthlyTokens, paidUntil, isCanceled, canCancel }: Details & { canCancel?: boolean }) {
  const api = useBillingApi();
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
    <div className="text-[15px]">
      <p className="font-medium">{tPlan.has(name) ? tPlan(name) : name}</p>
      <p>{tPricing("tokensPerMonth", { tokens: monthlyTokens })}</p>
      <p className="text-sm text-muted">{t(isCanceled ? "worksUntil" : "renews", { date })}</p>
      {canCancel && !isCanceled && (
        <button
          type="button"
          onClick={() => void cancel()}
          disabled={isBusy}
          className={`${secondaryButton} mt-4`}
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
