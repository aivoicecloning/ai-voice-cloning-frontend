import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { loadScript } from "./use-script";

afterEach(() => { vi.unstubAllGlobals(); });

const added: HTMLScriptElement[] = [];

beforeEach(() => {
  added.length = 0;
  vi.stubGlobal("document", { createElement: () => ({}), body: { append: (element: HTMLScriptElement) => added.push(element) } });
});

test("everyone waiting for a script learns that it has loaded", async () => {
  const waiting = [loadScript("/a.js"), loadScript("/a.js"), loadScript("/a.js")];
  expect(added).toHaveLength(1);
  added[0].onload!(new Event("load"));
  expect(await Promise.all(waiting)).toEqual([true, true, true]);
  expect(await loadScript("/a.js")).toBe(true);
  expect(added).toHaveLength(1);
});

test("a script that failed is requested again", async () => {
  const first = loadScript("/b.js");
  added[0].onerror!("error");
  expect(await first).toBe(false);
  const second = loadScript("/b.js");
  added[1].onload!(new Event("load"));
  expect(await second).toBe(true);
});
