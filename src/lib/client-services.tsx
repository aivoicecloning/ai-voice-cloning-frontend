"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";
import { createApi } from "./api";
import type {
  AnalyticsReader, AudioUrls, BillingApi, ClientApi, KeysApi, LibraryApi, Samples,
  SessionApi, SupportReader, SupportSender, UninstallFeedbackReader, UninstallFeedbackSender,
} from "./contracts";
import { createQueries } from "./queries";

const Client = createContext<ClientApi | null>(null);

/** This is the only place that chooses the browser transport. */
export function ClientServices({ children, adapter }: { children: ReactNode; adapter?: ClientApi }) {
  const [browser] = useState(() => createApi((url, options) => fetch(url, options)));
  return <Client value={adapter ?? browser}>{children}</Client>;
}

function useClient() {
  const client = use(Client);
  if (!client) throw new Error("ClientServices is missing");
  return client;
}

export const useSessionApi = (): SessionApi => useClient();
export const useBillingApi = (): BillingApi => useClient();
export const useAnalyticsReader = (): AnalyticsReader => useClient();
export const useKeysApi = (): KeysApi => useClient();
export const useSupportSender = (): SupportSender => useClient();
export const useSupportReader = (): SupportReader => useClient();
export const useUninstallFeedbackSender = (): UninstallFeedbackSender => useClient();
export const useUninstallFeedbackReader = (): UninstallFeedbackReader => useClient();
export const useAudioUrls = (): AudioUrls => useClient();
export const useSamples = (): Samples => useClient();
export const useLibraryApi = (): LibraryApi => useClient();

export function useDataQueries() {
  const client = useClient();
  return useMemo(() => createQueries(client), [client]);
}
