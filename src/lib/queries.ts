import { infiniteQueryOptions, queryOptions, type QueryFunctionContext } from "@tanstack/react-query";
import type { ReadApi, RecordingsReader } from "./contracts";
import type { Project, RecordingFilter, VoiceTraining } from "./models";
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

export const SESSION = ["session"] as const;
export const VOICES = [...OWN, "voices"];
export const TRAINING = [...OWN, "training"];
export const PROJECTS = [...OWN, "projects"];
export const DEFAULT_PROJECT_NAME = "Default Project";
export const recordingKey = (project: ProjectKey, filter?: RecordingFilter) =>
  filter ? [...foundRecordingsOf(project), filter] : [...recordingsOf(project), "all"];

const TRAINING_INTERVAL = 15_000;

export const isTraining = ({ latest }: VoiceTraining) => latest?.status === "queued" || latest?.status === "running";

/** The newest goes first. Without a filter these are all recordings of the project. */
export const recordingsQuery = (api: Pick<RecordingsReader, "getRecordings">, project: ProjectKey, filter?: RecordingFilter) =>
  infiniteQueryOptions({
    queryKey: recordingKey(project, filter),
    queryFn: ({ pageParam, signal }) => api.getRecordings(pageParam, project?.id, filter, signal),
    initialPageParam: 0,
    getNextPageParam: ({ total }, pages) => {
      const loaded = pages.reduce((count, { items }) => count + items.length, 0);
      return loaded > 0 && loaded < total ? loaded : undefined;
    },
    select: ({ pages }) => {
      const recordings = pages.flatMap(({ items }) => items);
      // A page begins with the end of the previous one when something was added on another device meanwhile.
      return [...new Map(recordings.map((recording) => [recording.id, recording])).values()];
    },
  });

export function createQueries(api: ReadApi) {
  const languagesQuery = queryOptions({
    queryKey: ["languages"],
    queryFn: ({ signal }) => api.getLanguages(signal),
    staleTime: Infinity,
  });

  const translationLanguagesQuery = queryOptions({
    queryKey: ["translation languages"],
    queryFn: ({ signal }) => api.getTranslationLanguages(signal),
    staleTime: Infinity,
  });

  const packagesQuery = queryOptions({ queryKey: ["packages"], staleTime: 5 * 60_000, queryFn: ({ signal }) => api.getPackages(signal) });

  const voicesQuery = queryOptions({ queryKey: VOICES, queryFn: ({ signal }) => api.getVoices(signal) });

  const trainingQuery = (voiceId: string) =>
    queryOptions({
      queryKey: [...TRAINING, voiceId],
      queryFn: ({ signal }) => api.getTraining(voiceId, signal),
      staleTime: 0,
      refetchInterval: ({ state }) => (state.data && isTraining(state.data) ? TRAINING_INTERVAL : false),
    });

  /**
   * Texts can be sent from other tabs and devices, so this list is asked for whenever the person comes back to the page.
   * It says which projects have changed, and only their texts and recordings are loaded again.
   */
  const projectsQuery = queryOptions({
    queryKey: PROJECTS,
    queryFn: async ({ client, queryKey, signal }: QueryFunctionContext) => {
      const known = client.getQueryData<Project[]>(queryKey) ?? [];
      const projects = await api.getProjects(signal);
      signal.throwIfAborted();
      for (const project of projects) {
        const before = known.find(({ id }) => id === project.id);
        if (before && before.version !== project.version) void reload(client, contentsOf(project));
      }
      return projects.map(project => project.isDefault ? { ...project, name: DEFAULT_PROJECT_NAME } : project);
    },
    refetchOnWindowFocus: "always",
  });

  const textsQuery = (project: Project) =>
    queryOptions({ queryKey: textsOf(project), queryFn: ({ signal }) => api.getSavedTexts(project.id, signal) });

  return {
    languagesQuery, translationLanguagesQuery, packagesQuery, voicesQuery, trainingQuery, projectsQuery, textsQuery,
    recordingsQuery: (project: ProjectKey, filter?: RecordingFilter) => recordingsQuery(api, project, filter),
  };
}
