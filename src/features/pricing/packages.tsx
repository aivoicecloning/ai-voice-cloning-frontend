"use client";

import { useEffect } from "react";
import type { TokenPackage } from "@/lib/api";
import { loadPaywall, usePaywall } from "./paywall-provider";
import { PlanPicker } from "./plan-picker";

export function Packages({ packages }: { packages: TokenPackage[] }) {
  const openPaywall = usePaywall();

  // The window has to open at the click, not after its script has been loaded.
  useEffect(() => void loadPaywall(), []);

  return <PlanPicker packages={packages} hasFeatures onBuy={openPaywall} />;
}
