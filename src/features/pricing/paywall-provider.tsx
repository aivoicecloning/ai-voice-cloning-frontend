"use client";

import dynamic from "next/dynamic";
import { createContext, use, useCallback, useState, type ReactNode } from "react";

const Paywall = dynamic(() => import("./paywall").then((module) => module.Paywall));

type OpenPaywall = (packageId?: string) => void;

const PaywallContext = createContext<OpenPaywall | null>(null);
const PendingContext = createContext<string | undefined>(undefined);

/** Opens the window where tokens are bought. With a package it goes straight to paying, without showing the prices. */
export function usePaywall(): OpenPaywall {
  const open = use(PaywallContext);
  if (!open) throw new Error("PaywallProvider is missing");
  return open;
}

/** The package that is being bought outside the window. */
export const usePendingPackage = () => use(PendingContext);

export function PaywallProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<{ packageId?: string }>();
  const open = useCallback((packageId?: string) => setRequest({ packageId }), []);

  return (
    <PaywallContext value={open}>
      <PendingContext value={request?.packageId}>{children}</PendingContext>
      {request && <Paywall packageId={request.packageId} onClose={() => setRequest(undefined)} />}
    </PaywallContext>
  );
}
