import { expect, test } from "vitest";
import { prepareSpeech, sameOrder, speechOptions } from "./recording-policy";

test("single and batch keep their original costs and ids", () => {
  const single = prepareSpeech("  hello ", "v", "");
  expect(single.cost).toBe(5);
  expect(single.intent?.input.language).toBeNull();
  const selected = [{ id: "a", name: null, text: "abc" }, { id: "b", name: null, text: "def" }];
  expect(prepareSpeech("ignored", "v", "en", { id: "p", selected })).toEqual({
    cost: 6, intent: { kind: "batch", input: { voiceId: "v", textIds: ["a", "b"], language: "en" } },
  });
  const request = { voiceId: "v", text: "same", language: null };
  expect(sameOrder({ ...request, textId: "1" }, { ...request, textId: "2" })).toBe(false);
});

test("the native language remains available when it cannot be translated", () => {
  const voice = { id: "v", name: "Test", isPreset: true, language: "en" };
  expect(speechOptions(voice, "", ["ru"])).toEqual({ spoken: "en", canTranslate: false, spokenLanguages: ["ru", "en"] });
});
