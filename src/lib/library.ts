import type { InfiniteData, QueryClient, QueryKey } from "@tanstack/react-query";
import {
  type api as transport,
  ApiError,
  type NewRecording,
  type NewVoice,
  type Project,
  type Recording,
  type RecordingPage,
  type SavedText,
  type Voice,
  type VoiceOrder,
} from "./api";
import {
  contentsOf,
  foundRecordingsOf,
  projectsQuery,
  recordingsOf,
  recordingsQuery,
  textsOf,
  trainingQuery,
  voicesQuery,
  type ProjectKey,
} from "./queries";
import { reload as refresh } from "./query-client";
import { titleOf } from "./title-of";

const VOICES = voicesQuery.queryKey;
const PROJECTS = projectsQuery.queryKey;

/** Something was changed on another device or, when the answer is lost, perhaps by this very request. */
const isOutdated = (reason: unknown) => reason instanceof ApiError && ["not_found", "network"].includes(reason.code);

const without = <T extends { id: string }>(items: T[], ...ids: string[]) => items.filter(({ id }) => !ids.includes(id));
const replace = <T extends { id: string }>(items: T[], changed: T) =>
  items.map((item) => (item.id === changed.id ? changed : item));

/** Changes every page. The totals say whether there is more to load, so they are changed too. */
const inPages =
  (change: (recordings: Recording[], page: number) => Recording[]) =>
  ({ pages, pageParams }: InfiniteData<RecordingPage>): InfiniteData<RecordingPage> => {
    const changed = pages.map(({ items }, page) => change(items, page));
    const added = changed.flat().length - pages.flatMap(({ items }) => items).length;
    return { pageParams, pages: changed.map((items, page) => ({ items, total: pages[page].total + added })) };
  };

export function makeLibrary(client: QueryClient, api: typeof transport, signal: AbortSignal) {
  const reload = (key: QueryKey) => refresh(client, key, signal);

  /** Sends a change. When the server knows something else than this page, that part is loaded again. */
  async function send<T>(request: Promise<T>, queryKey: QueryKey): Promise<T> {
    try {
      return await request;
    } catch (reason) {
      if (!signal.aborted && isOutdated(reason)) void reload(queryKey);
      throw reason;
    }
  }

  /** Changes what is loaded. The rest will come from the server as it is there. */
  const patch = <T>(queryKey: QueryKey, change: (data: T) => T) =>
  {
      signal.throwIfAborted();
      client.setQueriesData<T>({ queryKey }, (data) => data && change(data));
    };

  /** Repeats a change of the server here. An answer that is on its way may have been sent before the change. */
  async function edit<T>(queryKey: QueryKey, change: (data: T) => T) {
    patch(queryKey, change);
    if (client.isFetching({ queryKey }) > 0) await reload(queryKey);
  }

  const editRecordings = (project: ProjectKey, change: (recordings: Recording[]) => Recording[]) =>
    edit(recordingsOf(project), inPages(change));

  /** A new text is the last one. Its recordings are called after it. */
  async function putText(project: ProjectKey, text: Pick<SavedText, "id" | "text"> & Partial<SavedText>, title: string) {
    await edit<SavedText[]>(textsOf(project), (texts) => {
      const known = texts.find(({ id }) => id === text.id);
      return known ? replace(texts, { ...known, ...text }) : [...texts, { name: null, ...text }];
    });
    await editRecordings(project, (recordings) =>
      recordings.map((recording) => (recording.textId === text.id ? { ...recording, title } : recording)),
    );
  }

  /**
   * Everything a person can change. Each function sends one request and changes what is loaded in the same way, so that
   * nothing has to be loaded again.
   */
  return {
    createVoice: async (voice: NewVoice) => {
      const created = await api.createVoice(voice);
      await edit<Voice[]>(VOICES, (voices) => [created, ...without(voices, created.id)]);
      return created;
    },
    deleteVoice: async (id: string) => {
      await send(api.deleteVoice(id), VOICES);
      await edit<Voice[]>(VOICES, (voices) => without(voices, id));
    },
    trainVoice: async (id: string, recording: File, consentConfirmed: boolean) => {
      try {
        await api.trainVoice(id, recording, consentConfirmed);
      } finally {
        // It could have been started on another device, or the answer to this order was lost.
        await reload(trainingQuery(id).queryKey.slice(0, -1));
      }
    },
    stopTraining: async (id: string) => {
      try {
        await api.stopTraining(id);
      } finally {
        // It could have finished meanwhile.
        await reload(trainingQuery(id).queryKey.slice(0, -1));
      }
    },
    /** Changes nothing on the server, which has finished the training itself. */
    markTrained: (id: string) =>
      patch<Voice[]>(VOICES, (voices) =>
        voices.map((voice) => (voice.id === id ? { ...voice, isTrained: true } : voice)),
      ),

    createProject: async (name: string) => {
      const created = await api.createProject(name);
      // There is nothing to load for it yet.
      signal.throwIfAborted();
      client.setQueryData<SavedText[]>(textsOf(created), []);
      client.setQueryData(recordingsQuery(created).queryKey, { pages: [{ items: [], total: 0 }], pageParams: [0] });
      // The default project stays the first, the others go from new to old.
      await edit<Project[]>(PROJECTS, ([first, ...others]) => [first, created, ...without(others, created.id)]);
      return created;
    },
    renameProject: async (id: string, name: string) => {
      const renamed = await send(api.renameProject(id, name), PROJECTS);
      await edit<Project[]>(PROJECTS, (projects) =>
        projects.map((project) => (project.id === id ? { ...project, ...renamed } : project)),
      );
    },
    deleteProject: async (id: string) => {
      await send(api.deleteProject(id), PROJECTS);
      await edit<Project[]>(PROJECTS, (projects) => without(projects, id));
    },

    /** Without an identifier the text is a new one. */
    saveText: async (project: Project, text: string, id?: string) => {
      const saved = await send(
        id ? api.changeSavedText(project.id, id, text) : api.addText(project.id, text),
        contentsOf(project),
      );
      await putText(project, saved, titleOf(saved));
      return saved;
    },
    renameText: async (project: Project, id: string, name: string) => {
      const renamed = await send(api.renameSavedText(project.id, id, name), contentsOf(project));
      await putText(project, renamed, titleOf(renamed));
    },
    deleteText: async (project: Project, id: string) => {
      await send(api.deleteSavedText(project.id, id), contentsOf(project));
      await edit<SavedText[]>(textsOf(project), (texts) => without(texts, id));
      await editRecordings(project, (recordings) => recordings.filter(({ textId }) => textId !== id));
    },
    mergeTexts: async (project: Project, ids: string[]) => {
      const merged = await send(api.mergeSavedTexts(project.id, ids), contentsOf(project));
      await edit<SavedText[]>(textsOf(project), (texts) =>
        replace(without(texts, ...ids.filter((id) => id !== merged.id)), merged),
      );
      // Those of the other texts have other names and numbers now.
      await reload(recordingsOf(project));
      return merged;
    },
    voiceTexts: async (project: Project, order: VoiceOrder) => {
      try {
        await api.voiceSavedTexts(project.id, order);
      } finally {
        // Some of the texts could have been voiced before a failure.
        await reload(recordingsOf(project));
      }
    },

    createRecording: async (project: ProjectKey, request: NewRecording) => {
      const recording = await send(api.createRecording(request), contentsOf(project));
      await putText(project, { id: recording.textId, text: recording.text }, recording.title);
      await edit(
        recordingsQuery(project).queryKey,
        inPages((recordings, page) => (page === 0 ? [recording, ...without(recordings, recording.id)] : recordings)),
      );
      await reload(foundRecordingsOf(project));
      return recording;
    },
    renameRecording: async (project: ProjectKey, id: string, name: string) => {
      const renamed = await send(api.renameRecording(id, name), contentsOf(project));
      await editRecordings(project, (recordings) => replace(recordings, renamed));
    },
    deleteRecording: async (project: ProjectKey, id: string) => {
      await send(api.deleteRecording(id), contentsOf(project));
      await editRecordings(project, (recordings) => without(recordings, id));
    },
    /** Changes nothing on the server, but brings the news about recordings that are being made. */
    followRecordings: async (project: ProjectKey, ids: string[]) => {
      const { items } = await api.getRecordingsById(ids);
      const news = new Map(items.map((recording) => [recording.id, recording]));
      patch(
        recordingsOf(project),
        // What is not there any more was deleted on another device.
        inPages((recordings) =>
          recordings.flatMap((recording) => (ids.includes(recording.id) ? (news.get(recording.id) ?? []) : recording)),
        ),
      );
      return items;
    },
  };
}
