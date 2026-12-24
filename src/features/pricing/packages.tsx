"use client";

import { useEffect } from "react";
import type { TokenPackage } from "@/lib/api";
import { findBestValue, PackageCard } from "./package-card";
import { loadPaywall, usePaywall } from "./paywall-provider";

export function Packages({ packages }: { packages: TokenPackage[] }) {
  const openPaywall = usePaywall();
  const bestValue = findBestValue(packages);

  // The window has to open at the click, not after its script has been loaded.
  useEffect(() => void loadPaywall(), []);

  return packages.map((offer) => (
    <PackageCard key={offer.id} offer={offer} isBestValue={offer.id === bestValue} onBuy={() => openPaywall(offer.id)} />
  ));
}
