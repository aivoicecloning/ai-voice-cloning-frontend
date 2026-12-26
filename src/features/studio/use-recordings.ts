import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useSession } from "@/features/session/session";
import { RECORDINGS_PAGE, type Recording, type RecordingFilter } from "@/lib/models";
import { useLibrary } from "@/lib/use-library";
import { useDataQueries } from "@/lib/client-services";
import { contentsOf, type ProjectKey } from "@/lib/queries";

/** Every recording on the page loads the beginning of its audio, so they are not shown all at once. */
const SHOWN_AT_ONCE = 10;

/** The longer a recording takes, the less a few seconds more matter. */
const pauseAfter = (questions: number) => Math.min(2000 + 200 * questions, 10_000);

export const isActive = ({ status }: Recording) => status === "queued" || status === "running";

function useAllRecordings(project: ProjectKey) {
  const { recordingsQuery } = useDataQueries();
  const { isSignedIn } = useSession();
  return useInfiniteQuery({
    ...recordingsQuery(project),
    enabled: isSignedIn,
    // In the web app the list of projects says when there is something new.
    refetchOnWindowFocus: project ? false : "always",
  });
}

/** Finds what the server would find, and the names that are only shown. */
function search(recordings: Recording[], { textId, search = "" }: RecordingFilter) {
  const words = search.toLowerCase();
  return recordings.filter(
    ({ name, title, text, translatedText, voiceName, ...recording }) =>
      (!textId || recording.textId === textId) &&
      [name, title, text, translatedText, voiceName].some((value) => value?.toLowerCase().includes(words)),
  );
}

/** The recordings of a project, or only those of one of its texts or with the given words. */
export function useRecordings(project: ProjectKey, filter?: RecordingFilter) {
  const { recordingsQuery } = useDataQueries();
  const [limit, setLimit] = useState(SHOWN_AT_ONCE);
  const all = useAllRecordings(project);
  // Most projects are loaded completely, and there is nothing to ask the server about.
  const isServerNeeded = filter !== undefined && all.hasNextPage;
  const found = useInfiniteQuery({
    ...recordingsQuery(project, filter ?? {}),
    enabled: isServerNeeded,
  });
  const { data, error, isFetchingNextPage, hasNextPage, fetchNextPage } = isServerNeeded ? found : all;
  const recordings = data && filter && !isServerNeeded ? search(data, filter) : data;

  return {
    /** Missing until they are loaded. */
    getById: (id?: string) => id ? all.data?.find(row => row.id === id) : undefined,
    loadError: error,
    recordings: recordings?.slice(0, limit),
    hasMore: hasNextPage || (recordings?.length ?? 0) > limit,
    showMore: () => {
      if (!recordings || isFetchingNextPage) return;
      setLimit(current => current + SHOWN_AT_ONCE);
      if (hasNextPage && recordings.length < limit + SHOWN_AT_ONCE) void fetchNextPage();
    },
  };
}

/** Follows the recordings of a project that are being made until they are done. */
export function useProgress(project: ProjectKey) {
  const library = useLibrary();
  const { refresh } = useSession();
  const { data: recordings = [] } = useAllRecordings(project);
  const active = recordings.filter(isActive).map(({ id }) => id);

  useQuery({
    // Something new begins with short pauses again.
    queryKey: [...contentsOf(project), "progress", ...active],
    queryFn: async ({ signal }) => {
      // The oldest are made first, and they are at the end.
      const followed = await library.followRecordings(project, active.slice(-RECORDINGS_PAGE), signal);
      // A failed recording gives its tokens back.
      if (followed.some(({ status }) => status === "failed")) void refresh().catch(() => {});
      return followed;
    },
    enabled: active.length > 0,
    refetchInterval: ({ state }) => pauseAfter(state.dataUpdateCount),
  });
}
