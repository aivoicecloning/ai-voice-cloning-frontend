"use client";

import type { TokenPackage } from "@/lib/api";
import { usePaywall, usePendingChoice } from "./paywall-provider";
import { PlanPicker } from "./plan-picker";

export function Packages({ packages }: { packages: TokenPackage[] }) {
  const openPaywall = usePaywall();
  const pending = usePendingChoice();
  return <PlanPicker packages={packages} isBusy={pending !== undefined} onBuy={openPaywall} />;
}
