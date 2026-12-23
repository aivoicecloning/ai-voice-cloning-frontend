import { useCallback, useEffect, useState } from "react";
import { api, type Recording } from "@/lib/api";
import { useLoad, useReloadOnReturn } from "@/lib/use-load";

const PAGE_SIZE = 10;
const POLL_MS = 2000;

export const isActive = ({ status }: Recording) => status === "queued" || status === "running";

/** The list of recordings of a project, which follows unfinished ones until they are done. */
export function useRecordings(onFinished: () => void, projectId?: string) {
  const [take, setTake] = useState(PAGE_SIZE);
  const { data, reload, clear } = useLoad(useCallback(() => api.getRecordings(take, projectId), [take, projectId]));
  useReloadOnReturn(reload);
  const activeCount = data?.items.filter(isActive).length ?? 0;

  useEffect(() => {
    if (activeCount === 0) return;
    const timer = setInterval(reload, POLL_MS);
    // Runs when a recording finishes: a failed one returns its tokens, so the balance changes.
    return () => {
      clearInterval(timer);
      onFinished();
    };
  }, [activeCount, reload, onFinished]);

  return {
    recordings: data?.items ?? [],
    hasMore: (data?.total ?? 0) > take,
    showMore: () => setTake(take + PAGE_SIZE),
    reload,
    clear,
  };
}
