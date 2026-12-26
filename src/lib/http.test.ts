import { expect, test } from "vitest";
import { createApi } from "./api";
import { failureCode } from "./failure";

test("204 is valid only for explicitly empty results", async () => {
  const api = createApi(async () => new Response(null, { status: 204 }));
  expect(await api.getSession()).toBeNull();
  expect(await api.deleteVoice("id")).toBeNull();
  await expect(api.getVoices()).rejects.toMatchObject({ code: "invalid_response" });
});

test("HTTP failures, malformed payloads and aborts stay distinct", async () => {
  const api = createApi(async () => Response.json({}));
  await expect(api.getSession()).rejects.toMatchObject({ code: "invalid_response" });
  await expect(api.getRecordings(0)).rejects.toMatchObject({ code: "invalid_response" });
  await expect(api.getPackages()).rejects.toMatchObject({ code: "invalid_response" });
  await expect(api.getOrder("o")).rejects.toMatchObject({ code: "invalid_response" });
  await expect(createApi(async () => new Response("bad")).getVoices()).rejects.toMatchObject({ code: "invalid_response" });
  await expect(createApi(async () => new Response(null, { status: 429 })).getVoices()).rejects.toMatchObject({ code: "rate_limited" });
  await expect(api.getSession(AbortSignal.abort())).rejects.toMatchObject({ name: "AbortError" });
  expect(failureCode({ code: "insufficient_tokens" })).toBe("insufficient_tokens");
});

test("filters, repeated ids, scope and signals survive HTTP encoding", async () => {
  const signal = new AbortController().signal;
  const calls: string[] = [];
  const api = createApi(async (url, init) => {
    calls.push(url);
    expect(init.signal).toBe(signal);
    return Response.json({ total: 0, items: [] });
  });
  await api.getRecordings(50, "project", { textId: "text", search: "a b" }, signal);
  await api.getRecordingsById(["a", "b"], signal);
  expect(calls).toEqual(["/api/speech?skip=50&take=50&textId=text&search=a+b", "/api/speech?ids=a&ids=b"]);
});
