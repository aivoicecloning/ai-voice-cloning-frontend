"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { use, useEffect, useState } from "react";
import { useConsent } from "@/features/consent/consent";
import type { TokenPackage } from "@/lib/models";
import { useDataQueries } from "@/lib/client-services";
import { loadPaywall, usePaywall } from "./paywall-provider";
import { PlanPicker } from "./plan-picker";
import { suggestCurrency } from "./plans";

/** The packages are null when they did not load. */
export type Offers = { packages: TokenPackage[] | null; country: string | null };

/** The first page waits for the server. After that the prices are known, and another language shows them at once. */
export function Packages({ offers }: { offers: Promise<Offers> }) {
  const { packagesQuery } = useDataQueries();
  const t = useTranslations("pricing");
  const locale = useLocale();
  const openPaywall = usePaywall();
  const client = useQueryClient();
  const { country, isCountryKnown } = useConsent();
  const [known] = useState((): Offers | null => {
    const packages = client.getQueryData(packagesQuery.queryKey);
    return packages && isCountryKnown ? { packages, country: country ?? null } : null;
  });
  const { packages, country: from } = known ?? use(offers);

  // The window has to open at the click, not after its script has been loaded.
  useEffect(() => void loadPaywall(), []);

  if (!packages) return <p className="text-muted">{t("loadFailed")}</p>;
  return (
    <PlanPicker packages={packages} suggestedCurrency={suggestCurrency(locale, from)} hasFeatures onBuy={openPaywall} />
  );
}
