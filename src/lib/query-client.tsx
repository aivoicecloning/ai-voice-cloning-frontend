"use client";

import { QueryClient, QueryClientProvider, type QueryKey } from "@tanstack/react-query";
import type { ReactNode } from "react";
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

export function QueryProvider({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={getQueryClient()}>{children}</QueryClientProvider>;
}

/** What is on the page is loaded again now, the rest when it is needed. Answers that are on their way are too old. */
export async function reload(queryKey: QueryKey) {
  const client = getQueryClient();
  await client.cancelQueries({ queryKey });
  await client.invalidateQueries({ queryKey });
}
