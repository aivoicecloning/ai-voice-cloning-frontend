"use client";

import { useQueryClient } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";
import { useDataQueries } from "@/lib/client-services";
import type { Choice } from "./plans";

export const loadPaywall = () => import("./paywall").then((module) => module.Paywall);
const Paywall = dynamic(loadPaywall);

type OpenPaywall = (choice?: Choice) => void;

const PaywallContext = createContext<OpenPaywall | null>(null);

/** Opens the window where tokens are bought. With a choice it goes straight to paying, without showing the prices. */
export function usePaywall(): OpenPaywall {
  const open = use(PaywallContext);
  if (!open) throw new Error("PaywallProvider is missing");
  return open;
}

export function PaywallProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<{ choice?: Choice }>();
  const client = useQueryClient();
  const { packagesQuery } = useDataQueries();

  // Pricing seeds the same public key from its server-rendered catalog.
  useEffect(() => {
    if (!window.location.pathname.endsWith("/pricing")) void client.prefetchQuery(packagesQuery);
  }, [client, packagesQuery]);

  const open = useCallback((choice?: Choice) => setRequest({ choice }), []);

  return (
    <PaywallContext value={open}>
      {children}
      {request && <Paywall choice={request.choice} onClose={() => setRequest(undefined)} />}
    </PaywallContext>
  );
}
