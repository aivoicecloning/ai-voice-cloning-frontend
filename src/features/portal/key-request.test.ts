import { expect, test } from "vitest";
import { keyRequest, type KeyDraft } from "./key-request";

const draft: KeyDraft = {
  name: " My client ", canCreate: true, canReadLibrary: false, canManage: false,
  tokenLimit: "1000", webhookUrl: " https://example.com/hook ",
};

test("a key that creates may have a limit and a webhook", () => {
  expect(keyRequest(draft)).toEqual({
    name: "My client", canCreate: true, canReadLibrary: false, canManage: false,
    tokenLimit: 1000, webhookUrl: "https://example.com/hook",
  });
  expect(keyRequest({ ...draft, tokenLimit: "", webhookUrl: " " })).toMatchObject({ tokenLimit: null, webhookUrl: null });
});

test("what was typed before creation was switched off is not sent", () => {
  expect(keyRequest({ ...draft, canCreate: false })).toMatchObject({ tokenLimit: null, webhookUrl: null });
});

test("managing includes reading", () => {
  expect(keyRequest({ ...draft, canManage: true })).toMatchObject({ canManage: true, canReadLibrary: true });
});
