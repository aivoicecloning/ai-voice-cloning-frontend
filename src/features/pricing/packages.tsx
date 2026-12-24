"use client";

import type { TokenPackage } from "@/lib/api";
import { findBestValue, PackageCard } from "./package-card";
import { usePaywall, usePendingPackage } from "./paywall-provider";

export function Packages({ packages }: { packages: TokenPackage[] }) {
  const openPaywall = usePaywall();
  const pendingId = usePendingPackage();
  const bestValue = findBestValue(packages);
  return packages.map((offer) => (
    <PackageCard
      key={offer.id}
      offer={offer}
      isBestValue={offer.id === bestValue}
      isBusy={offer.id === pendingId}
      isDisabled={pendingId !== undefined}
      onBuy={() => openPaywall(offer.id)}
    />
  ));
}
