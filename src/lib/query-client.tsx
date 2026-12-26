"use client";

import { QueryClient, QueryClientProvider, type QueryKey } from "@tanstack/react-query";
import { createContext, use, useState, type ReactNode } from "react";
import { createScope } from "./account-scope";
import { ApiError } from "./api";

const createClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 5 * 60_000,
        refetchOnWindowFocus: false,
        // The server means what it says, only a connection can come back.
        retry: (failures, error) => failures < 2 && error instanceof ApiError && error.code === "network",
      },
    },
  });

let browserClient: QueryClient | undefined;

/** One for all pages: what is loaded stays loaded on the way between them. On the server every visitor has their own. */
export const getQueryClient = () =>
  typeof window === "undefined" ? createClient() : (browserClient ??= createClient());

const Scope = createContext<ReturnType<typeof createScope> | null>(null);

export function useAccountScope() {
  const scope = use(Scope);
  if (!scope) throw new Error("QueryProvider is missing");
  return scope;
}

export function QueryProvider({ children }: { children: ReactNode }) {
  const [scope] = useState(createScope);
  return (
    <QueryClientProvider client={getQueryClient()}>
      <Scope value={scope}>{children}</Scope>
    </QueryClientProvider>
  );
}

/** What is on the page is loaded again now, the rest when it is needed. Answers that are on their way are too old. */
export async function reload(client: QueryClient, queryKey: QueryKey, signal?: AbortSignal) {
  signal?.throwIfAborted();
  await client.cancelQueries({ queryKey });
  signal?.throwIfAborted();
  await client.invalidateQueries({ queryKey });
}
