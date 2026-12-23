"use client";

import type { TokenPackage } from "@/lib/api";
import { findBestValue, PackageCard } from "./package-card";
import { usePaywall } from "./paywall-provider";

export function Packages({ packages }: { packages: TokenPackage[] }) {
  const openPaywall = usePaywall();
  const bestValue = findBestValue(packages);
  return packages.map((offer) => (
    <PackageCard key={offer.id} offer={offer} isBestValue={offer.id === bestValue} onBuy={() => openPaywall(offer.id)} />
  ));
}
