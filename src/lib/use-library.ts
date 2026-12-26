import { useMemo } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { makeLibrary } from "./library";
import { useAccountScope } from "./query-client";

export function useLibrary() {
  const client = useQueryClient();
  const signal = useAccountScope().current();
  return useMemo(() => makeLibrary(client, api, signal), [client, signal]);
}
