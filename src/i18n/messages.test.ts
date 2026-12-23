import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { routing } from "./routing";

const read = (locale: string) =>
  ["ui", "projects"].map((file) => JSON.parse(readFileSync(`messages/${locale}/${file}.json`, "utf8")));

const keysOf = (value: object, path = ""): string[] =>
  Object.entries(value).flatMap(([key, child]) =>
    typeof child === "string" ? `${path}${key}` : keysOf(child, `${path}${key}.`),
  );

test.each(routing.locales)("the interface in %s has the same texts as in English", (locale) => {
  expect(keysOf(read(locale)).sort()).toEqual(keysOf(read("en")).sort());
});
