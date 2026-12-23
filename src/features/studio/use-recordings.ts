import { useCallback, useEffect, useState } from "react";
import { api, type RecordingFilter, type RecordingStatus } from "@/lib/api";
import { useLoad, useReloadOnReturn } from "@/lib/use-load";

const PAGE_SIZE = 10;
const POLL_MS = 2000;

export const isActive = ({ status }: { status: RecordingStatus }) => status === "queued" || status === "running";

/** Reloads what is being made until it is done. Then `onFinished` runs: a failed recording returns its tokens. */
export function useProgress(activeCount: number, reload: () => void, onFinished: () => void) {
  useEffect(() => {
    if (activeCount === 0) return;
    const timer = setInterval(reload, POLL_MS);
    return () => {
      clearInterval(timer);
      onFinished();
    };
  }, [activeCount, reload, onFinished]);
}

/**
 * The list of recordings of a project or of one of its texts, which follows unfinished ones until they are done. */
export function useRecordings(onFinished: () => void, { projectId, textId, search }: RecordingFilter, contents?: string) {
  const [take, setTake] = useState(PAGE_SIZE);
  const { data, reload, clear } = useLoad(
    useCallback(() => api.getRecordings(take, { projectId, textId, search }), [take, projectId, textId, search]),
  );
  useReloadOnReturn(reload);
  useEffect(() => {
    if (contents !== undefined) void reload();
  }, [contents, reload]);
  useProgress(data?.items.filter(isActive).length ?? 0, reload, onFinished);

  return {
    isLoaded: data !== undefined,
    recordings: data?.items ?? [],
    hasMore: (data?.total ?? 0) > take,
    showMore: () => setTake(take + PAGE_SIZE),
    reload,
    clear,
  };
}
