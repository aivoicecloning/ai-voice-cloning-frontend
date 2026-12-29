"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Dialog } from "@/components/dialog";
import { card, field, primaryButton, secondaryButton } from "@/components/styles";
import { useSession } from "@/features/session/session";
import { isKnownToBrowsers } from "@/i18n/browser-support";
import { useBillingApi } from "@/lib/client-services";
import type { Purchase } from "@/lib/models";
import { planNameOf } from "@/lib/plan-name";
import { useErrorText } from "@/lib/use-error-text";
import { usePlanName } from "@/lib/use-plan-name";

const QUERY = ["purchases"];

/** What was bought in the last days, with the button to withdraw from the contract that the law asks for. */
export function Purchases() {
  const api = useBillingApi();
  const t = useTranslations("portal");
  const locale = useLocale();
  const describeName = usePlanName();
  const [chosen, setChosen] = useState<Purchase>();
  const { data: purchases } = useQuery({ queryKey: QUERY, queryFn: ({ signal }) => api.getPurchases(signal) });
  if (!purchases?.length) return null;

  const dates = new Intl.DateTimeFormat(isKnownToBrowsers(locale) ? locale : "en", { dateStyle: "medium" });
  return (
    <section className={`${card} mt-6 p-6`}>
      <h2 className="text-lg font-semibold">{t("purchases")}</h2>
      <ul className="mt-4 grid gap-5">
        {purchases.map((purchase) => (
          <li key={purchase.id} className="flex flex-wrap items-center justify-between gap-3 text-[15px]">
            <div>
              <p className="font-medium">{describeName(planNameOf(purchase.packageId))}</p>
              <p className="text-sm text-muted">{dates.format(new Date(purchase.paidAt))}</p>
            </div>
            {purchase.withdrawnAt ? (
              <p role="status">{t("withdrawn", { date: dates.format(new Date(purchase.withdrawnAt)) })}</p>
            ) : (
              <button type="button" onClick={() => setChosen(purchase)} className={secondaryButton}>
                {t("withdraw")}
              </button>
            )}
          </li>
        ))}
      </ul>
      {chosen && (
        <Withdrawal
          purchase={chosen}
          details={`${describeName(planNameOf(chosen.packageId))}, ${dates.format(new Date(chosen.paidAt))}`}
          onClose={() => setChosen(undefined)}
        />
      )}
    </section>
  );
}

/** The person says who they are, sees which contract it is about, and confirms. */
function Withdrawal({ purchase, details, onClose }: { purchase: Purchase; details: string; onClose: () => void }) {
  const api = useBillingApi();
  const t = useTranslations("portal");
  const errorText = useErrorText();
  const queries = useQueryClient();
  const { session, refresh } = useSession();
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<unknown>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setIsBusy(true);
    setError(undefined);
    try {
      await api.withdraw(purchase.id, String(form.get("name")).trim(), String(form.get("email")).trim());
    } catch (reason) {
      setError(reason);
      setIsBusy(false);
      return;
    }
    // It has arrived, whatever happens to the lists.
    await Promise.allSettled([queries.invalidateQueries({ queryKey: QUERY }), refresh()]);
    onClose();
  }

  return (
    <Dialog title={t("withdraw")} onClose={onClose} className="w-[min(28rem,calc(100vw-2rem))]">
      <form onSubmit={(event) => void submit(event)} className="mt-5 grid gap-5">
        <div className="text-[15px]">
          <p className="font-medium">{details}</p>
          <p className="break-all text-sm text-muted">{purchase.id}</p>
        </div>
        <label className="grid gap-1.5 text-[15px]">
          {t("buyerName")}
          <input name="name" defaultValue={session?.displayName ?? undefined} autoComplete="name" required maxLength={200} className={field} />
        </label>
        <label className="grid gap-1.5 text-[15px]">
          {t("email")}
          <input name="email" type="email" defaultValue={session?.email ?? undefined} autoComplete="email" required maxLength={254} dir="ltr" className={field} />
        </label>
        {error !== undefined && (
          <p role="alert" className="text-record">
            {errorText(error)}
          </p>
        )}
        <button type="submit" disabled={isBusy} className={primaryButton}>
          {t("confirmWithdrawal")}
        </button>
      </form>
    </Dialog>
  );
}
