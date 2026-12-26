import { useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useLibraryApi } from "./client-services";
import { makeLibrary } from "./library";
import { useAccountScope } from "./query-client";

export function useLibrary() {
  const api = useLibraryApi();
  const client = useQueryClient();
  const signal = useAccountScope().current();
  return useMemo(() => makeLibrary(client, api, signal), [api, client, signal]);
}
