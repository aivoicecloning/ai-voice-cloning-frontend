import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { LEGAL_ONLY_LANGUAGES } from "@/lib/legal";
import { routing } from "./routing";

const read = (locale: string, files: string[]) =>
  files.map((file) => JSON.parse(readFileSync(`messages/${locale}/${file}.json`, "utf8")));

const textsOf = (value: object, path = ""): [key: string, text: string][] =>
  Object.entries(value).flatMap(([key, child]) =>
    typeof child === "string" ? [[path + key, child]] : textsOf(child, `${path}${key}.`),
  );

const keysOf = (value: object) => textsOf(value).map(([key]) => key).sort();

/** What a translation must not lose: the names of values and the tags around links. */
const marksOf = (value: object) =>
  Object.fromEntries(textsOf(value).map(([key, text]) => [key, (text.match(/\{\w+\}|<\/?\w+>/g) ?? []).sort()]));

test.each(routing.locales)("the interface in %s has the same texts as in English", (locale) => {
  expect(keysOf(read(locale, ["ui", "projects"]))).toEqual(keysOf(read("en", ["ui", "projects"])));
  expect(marksOf(read(locale, ["extension"]))).toEqual(marksOf(read("en", ["extension"])));
});

test.each([...routing.locales, ...Object.keys(LEGAL_ONLY_LANGUAGES)])("the documents in %s are complete", (locale) => {
  expect(marksOf(read(locale, ["legal"]))).toEqual(marksOf(read("en", ["legal"])));
  for (const [key, text] of textsOf(read(locale, ["legal"]))) expect(text.trim(), key).not.toBe("");
});
