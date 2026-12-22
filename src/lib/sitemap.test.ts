import { expect, test } from "vitest";
import { drawBranches } from "./sitemap";

test("draws a tree", () => {
  expect(drawBranches(["", "/a", "/a/b", "/a/c", "/d", "/d/e"])).toEqual([
    "",
    "├─ ",
    "│  ├─ ",
    "│  └─ ",
    "└─ ",
    "   └─ ",
  ]);
});
