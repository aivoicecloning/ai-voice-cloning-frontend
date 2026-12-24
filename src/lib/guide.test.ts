import { expect, test } from "vitest";
import { routing } from "@/i18n/routing";
import { loadGuide } from "./guide";

const count = (html: string, pattern: RegExp) => html.match(pattern)?.length ?? 0;

test.each(routing.locales)("the guide in %s is complete and its contents lead to the sections", (locale) => {
  const { title, description, html } = loadGuide(locale);
  expect(title).not.toMatch(/^#/);
  expect(description.length).toBeLessThan(190);
  expect(count(html, /<h2 /g)).toBe(10);
  expect(count(html, /<table>/g)).toBe(2);
  expect(count(html, /<pre>/g)).toBe(1);
  expect(html).not.toMatch(/\[ \]|README/);

  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);
  const targets = [...html.matchAll(/href="#([^"]+)"/g)].map((match) => decodeURIComponent(match[1]));
  expect(targets.length).toBeGreaterThanOrEqual(10);
  expect(ids).toEqual(expect.arrayContaining(targets));
});
