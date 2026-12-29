import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { isKnownToBrowsers } from "./browser-support";
import { routing } from "./routing";

test("the messages format no numbers in languages that browsers do not know", () => {
  for (const locale of routing.locales.filter((one) => !isKnownToBrowsers(one)))
    for (const file of ["ui", "content", "legal", "extension", "projects"])
      expect(readFileSync(`messages/${locale}/${file}.json`, "utf8"), `${locale}/${file}`).not.toMatch(/, number|, plural|#/);
});
