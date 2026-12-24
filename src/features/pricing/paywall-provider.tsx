"use client";

import dynamic from "next/dynamic";
import { createContext, use, useCallback, useState, type ReactNode } from "react";
import type { Choice } from "./plans";

const Paywall = dynamic(() => import("./paywall").then((module) => module.Paywall));

type OpenPaywall = (choice?: Choice) => void;

const PaywallContext = createContext<OpenPaywall | null>(null);
const PendingContext = createContext<Choice | undefined>(undefined);

/** Opens the window where tokens are bought. With a choice it goes straight to paying, without showing the prices. */
export function usePaywall(): OpenPaywall {
  const open = use(PaywallContext);
  if (!open) throw new Error("PaywallProvider is missing");
  return open;
}

/** What is being bought outside the window. */
export const usePendingChoice = () => use(PendingContext);

export function PaywallProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<{ choice?: Choice }>();
  const open = useCallback((choice?: Choice) => setRequest({ choice }), []);

  return (
    <PaywallContext value={open}>
      <PendingContext value={request?.choice}>{children}</PendingContext>
      {request && <Paywall choice={request.choice} onClose={() => setRequest(undefined)} />}
    </PaywallContext>
  );
}
