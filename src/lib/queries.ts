import { infiniteQueryOptions, queryOptions, type QueryFunctionContext } from "@tanstack/react-query";
import { api, type Project, type RecordingFilter, type VoiceTraining } from "./api";
import { reload } from "./query-client";

/** Begins the keys of everything that belongs to the account. The next person at this computer must not see it. */
export const OWN = ["own"];

/** Missing on the home page, which works with the default project and does not know its identifier. */
export type ProjectKey = Pick<Project, "id" | "isDefault"> | undefined;

export const contentsOf = (project: ProjectKey) => [
  ...OWN,
  "contents",
  !project || project.isDefault ? "default" : project.id,
];
export const textsOf = (project: ProjectKey) => [...contentsOf(project), "texts"];
export const recordingsOf = (project: ProjectKey) => [...contentsOf(project), "recordings"];
/** Found by the server. Only projects with many recordings need it. */
export const foundRecordingsOf = (project: ProjectKey) => [...recordingsOf(project), "found"];

/** The person could have spent tokens on another device or changed the account in another tab. */
export const sessionQuery = queryOptions({
  queryKey: ["session"],
  queryFn: api.getSession,
  refetchOnWindowFocus: "always",
});

export const languagesQuery = queryOptions({
  queryKey: ["languages"],
  queryFn: api.getLanguages,
  staleTime: Infinity,
});

export const translationLanguagesQuery = queryOptions({
  queryKey: ["translation languages"],
  queryFn: api.getTranslationLanguages,
  staleTime: Infinity,
});

export const packagesQuery = queryOptions({ queryKey: ["packages"], queryFn: api.getPackages });

export const voicesQuery = queryOptions({ queryKey: [...OWN, "voices"], queryFn: api.getVoices });

const TRAINING_INTERVAL = 15_000;

export const isTraining = ({ latest }: VoiceTraining) => latest?.status === "queued" || latest?.status === "running";

export const trainingQuery = (voiceId: string) =>
  queryOptions({
    queryKey: [...OWN, "training", voiceId],
    queryFn: () => api.getTraining(voiceId),
    staleTime: 0,
    refetchInterval: ({ state }) => (state.data && isTraining(state.data) ? TRAINING_INTERVAL : false),
  });

/**
 * Texts can be sent from other tabs and devices, so this list is asked for whenever the person comes back to the page.
 * It says which projects have changed, and only their texts and recordings are loaded again.
 */
export const projectsQuery = queryOptions({
  queryKey: [...OWN, "projects"],
  queryFn: async ({ client, queryKey }: QueryFunctionContext) => {
    const known = client.getQueryData<Project[]>(queryKey) ?? [];
    const projects = await api.getProjects();
    for (const project of projects) {
      const before = known.find(({ id }) => id === project.id);
      if (before && before.version !== project.version) void reload(client, contentsOf(project));
    }
    return projects;
  },
  refetchOnWindowFocus: "always",
});

export const textsQuery = (project: Project) =>
  queryOptions({ queryKey: textsOf(project), queryFn: () => api.getSavedTexts(project.id) });

/** The newest goes first. Without a filter these are all recordings of the project. */
export const recordingsQuery = (project: ProjectKey, filter?: RecordingFilter) =>
  infiniteQueryOptions({
    queryKey: filter ? [...foundRecordingsOf(project), filter] : [...recordingsOf(project), "all"],
    queryFn: ({ pageParam }) => api.getRecordings(pageParam, project?.id, filter),
    initialPageParam: 0,
    getNextPageParam: ({ total }, pages) => {
      const loaded = pages.flatMap(({ items }) => items).length;
      return loaded < total ? loaded : undefined;
    },
    select: ({ pages }) => {
      const recordings = pages.flatMap(({ items }) => items);
      // A page begins with the end of the previous one when something was added on another device meanwhile.
      return [...new Map(recordings.map((recording) => [recording.id, recording])).values()];
    },
  });
