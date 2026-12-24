import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";
import { loadMessages } from "@/i18n/messages";
import { routing } from "@/i18n/routing";
import { sceneAudio } from "./scene-audio";
import { USE_CASES } from "./use-cases";

test.each(routing.locales)("every line of the scenes in %s has a recording", async (locale) => {
  const { useCases } = await loadMessages(locale);
  const missing = USE_CASES.flatMap((slug) =>
    useCases.items[slug].scene.map(([label], index) => sceneAudio(locale, slug, label, index)),
  ).filter((path) => {
    const file = join("public", path);
    return !existsSync(file) || statSync(file).size < 2000;
  });
  expect(missing).toEqual([]);
});
