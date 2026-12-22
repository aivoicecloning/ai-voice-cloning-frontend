"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { card, primaryButton } from "@/components/styles";
import { useTrack } from "@/features/analytics/track";
import { useSession } from "@/features/session/session";
import { isKnownToBrowsers } from "@/i18n/browser-support";
import { api, type TokenPackage } from "@/lib/api";
import { useErrorText } from "@/lib/use-error-text";

type PackageName = Parameters<ReturnType<typeof useTranslations<"pricing.packages">>>[0];

export function Packages({ packages }: { packages: TokenPackage[] }) {
  const t = useTranslations("pricing");
  const tPackage = useTranslations("pricing.packages");
  const locale = useLocale();
  const errorText = useErrorText();
  const track = useTrack();
  const { isSignedIn } = useSession();
  const [error, setError] = useState("");

  async function buy(packageId: string) {
    setError("");
    try {
      const { url } = await api.createOrder(packageId, window.location.pathname);
      track("package_ordered");
      window.location.assign(url);
    } catch (reason) {
      setError(errorText(reason));
    }
  }

  const price = (value: number, currency: string) =>
    new Intl.NumberFormat(isKnownToBrowsers(locale) ? locale : "en", {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 3,
    }).format(value);

  return (
    <>
      {packages.map(({ id, tokens, price: total, currency }) => (
        <li key={id} className={`${card} flex flex-col p-6`}>
          <h2 className="text-lg font-medium">{tPackage.has(id as PackageName) ? tPackage(id as PackageName) : id}</h2>
          <p className="mt-3 text-4xl font-semibold tabular-nums">{price(total, currency)}</p>
          <p className="mt-3">{t("tokens", { tokens })}</p>
          <p className="mt-1 mb-6 text-muted">{t("perThousand", { price: price((total / tokens) * 1000, currency) })}</p>
          <button type="button" onClick={() => buy(id)} disabled={!isSignedIn} className={`${primaryButton} mt-auto`}>
            {t("buy")}
          </button>
        </li>
      ))}
      <li className="col-span-full empty:hidden">
        {!isSignedIn && <p className="text-muted">{t("signInFirst")}</p>}
        {error && (
          <p role="alert" className="text-record">
            {error}
          </p>
        )}
      </li>
    </>
  );
}

/** Shown after the test payment provider sends the customer back with ?order=. */
export function TestPayment() {
  const t = useTranslations("pricing");
  const errorText = useErrorText();
  const { refresh } = useSession();
  const orderId = useSearchParams().get("order");
  const [message, setMessage] = useState("");

  if (!orderId) return null;

  const confirm = () =>
    api
      .confirmTestPayment(orderId)
      .then(refresh)
      .then(
        () => setMessage(t("paid")),
        (reason) => setMessage(errorText(reason)),
      );

  return (
    <div role="status" className={`${card} mt-8 grid justify-items-start gap-4 border-accent p-6`}>
      <p>{message || t("testOrder")}</p>
      {!message && (
        <button type="button" onClick={confirm} className={primaryButton}>
          {t("confirmTest")}
        </button>
      )}
    </div>
  );
}
