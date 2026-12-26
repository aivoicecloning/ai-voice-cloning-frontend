import { beforeEach, expect, test, vi } from "vitest";
import { createApi } from "./api";
import type { Recording } from "./models";
import { makeLibrary } from "./library";
import { createQueries } from "./queries";
import { QueryClient } from "@tanstack/react-query";
import { createScope } from "./account-scope";

const project = { id: "default", name: "Default Project", isDefault: true };
const book = { id: "book", name: "Book", isDefault: false };
const recording = (id: string, textId = "text") => ({ id, textId, title: "Text" }) as Recording;

/** Answers of the server by request, for example "GET projects". */
const answers: Record<string, () => unknown> = {};
const asked: string[] = [];

const api = createApi(async (url: string, { method = "GET" }: RequestInit = {}) => {
  const request = `${method} ${url.replace("/api/", "")}`;
  asked.push(request);
  const answer = await answers[request]();
  return answer instanceof Response ? answer : Response.json(answer);
});

const { projectsQuery, recordingsQuery, textsQuery } = createQueries(api);
const client = new QueryClient();
const library = makeLibrary(client, api, new AbortController().signal);
const projects = () => client.getQueryData(projectsQuery.queryKey);
const recordings = () => client.getQueryData(recordingsQuery(project).queryKey);

beforeEach(() => {
  client.clear();
  for (const key of Object.keys(answers)) delete answers[key];
  asked.length = 0;
  client.setQueryData(projectsQuery.queryKey, [project]);
  client.setQueryData(textsQuery(project).queryKey, [{ id: "text", name: null, text: "Text" }]);
  const pages = [["5", "4", "3"], ["2", "1"]].map((ids) => ({ items: ids.map((id) => recording(id)), total: 5 }));
  client.setQueryData(recordingsQuery(project).queryKey, { pages, pageParams: [0, 3] });
});

test("an answer that was sent before a change does not undo it", async () => {
  let answer: (projects: unknown) => void = () => {};
  answers["GET projects"] = () => new Promise((resolve) => (answer = resolve));
  answers["POST projects"] = () => book;
  const loading = client.fetchQuery({ ...projectsQuery, staleTime: 0 }).catch(() => {});
  await library.createProject("Book");
  answer([project]);
  await loading;
  expect(projects()).toEqual([project, book]);
  // The answer could have had other news, so the list is asked for again when it is needed.
  expect(client.getQueryState(projectsQuery.queryKey)?.isInvalidated).toBe(true);
});

test("a change of the recordings keeps the pages and their totals", async () => {
  answers["DELETE speech/4"] = () => new Response(null, { status: 204 });
  await library.deleteRecording(project, "4");
  expect(recordings()?.pages.map(({ items, total }) => [items.map(({ id }) => id), total])).toEqual([[["5", "3"], 4], [["2", "1"], 4]]);

  answers["POST speech"] = () => ({ ...recording("6"), text: "Changed" });
  await library.createRecording(project, { voiceId: "voice", text: "Changed", language: null, textId: "text" });
  expect(recordings()?.pages.map(({ items, total }) => [items.map(({ id }) => id), total])).toEqual([[["6", "5", "3"], 5], [["2", "1"], 5]]);
  expect(client.getQueryData(textsQuery(project).queryKey)).toEqual([{ id: "text", name: null, text: "Changed" }]);
  expect(asked).toEqual(["DELETE speech/4", "POST speech"]);
});

test("recordings that are being made and have been deleted elsewhere disappear", async () => {
  answers["GET speech?ids=5&ids=4"] = () => ({ items: [{ ...recording("4"), status: "completed" }], total: 1 });
  await library.followRecordings(project, ["5", "4"]);
  expect(recordings()?.pages[0].items).toEqual([{ ...recording("4"), status: "completed" }, recording("3")]);
});

test("only a change that the server does not know about makes the site load again", async () => {
  const refuse = (status: number, code: string) => () => Response.json({ code }, { status });
  const isOutdated = () => client.getQueryState(projectsQuery.queryKey)?.isInvalidated;
  answers["PUT projects/book"] = refuse(400, "name_invalid");
  await expect(library.renameProject("book", "")).rejects.toThrow();
  expect(isOutdated()).toBe(false);
  answers["PUT projects/book"] = refuse(404, "not_found");
  await expect(library.renameProject("book", "Novel")).rejects.toThrow();
  await vi.waitFor(() => expect(isOutdated()).toBe(true));
});

test("a late response cannot write into another account's default project", async () => {
  const scope = createScope();
  const first = makeLibrary(client, api, scope.current());
  const delayed = Promise.withResolvers<Recording>();
  answers["POST speech"] = () => delayed.promise;
  const pending = first.createRecording(undefined, { text: "A", language: null, voiceId: "own" });
  scope.rotate();
  await client.resetQueries();
  const next = { pages: [{ total: 1, items: [recording("B")] }], pageParams: [0] };
  client.setQueryData(recordingsQuery(project).queryKey, next);
  delayed.resolve(recording("A"));
  await expect(pending).rejects.toMatchObject({ name: "AbortError" });
  expect(recordings()).toEqual(next);
});

test("renaming invalidates word searches, but not the list of the text", async () => {
  const words = recordingsQuery(project, { search: "old" }).queryKey;
  const text = recordingsQuery(project, { textId: "text" }).queryKey;
  const pages = { pages: [{ total: 1, items: [recording("4")] }], pageParams: [0] };
  client.setQueryData(words, pages);
  client.setQueryData(text, pages);
  answers["PUT speech/4/name"] = () => ({ ...recording("4"), name: "new" });
  await library.renameRecording(project, "4", "new");
  expect(client.getQueryState(words)?.isInvalidated).toBe(true);
  expect(client.getQueryState(text)?.isInvalidated).toBe(false);
});
