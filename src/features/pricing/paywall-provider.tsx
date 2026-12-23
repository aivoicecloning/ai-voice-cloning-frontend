"use client";

import dynamic from "next/dynamic";
import { createContext, use, useCallback, useState, type ReactNode } from "react";

const Paywall = dynamic(() => import("./paywall").then((module) => module.Paywall));

type OpenPaywall = (packageId?: string) => void;

const PaywallContext = createContext<OpenPaywall | null>(null);

/** Opens the window where tokens are bought. With a package it goes straight to paying for it. */
export function usePaywall(): OpenPaywall {
  const open = use(PaywallContext);
  if (!open) throw new Error("PaywallProvider is missing");
  return open;
}

export function PaywallProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<{ packageId?: string }>();
  const open = useCallback((packageId?: string) => setRequest({ packageId }), []);

  return (
    <PaywallContext value={open}>
      {children}
      {request && <Paywall packageId={request.packageId} onClose={() => setRequest(undefined)} />}
    </PaywallContext>
  );
}
