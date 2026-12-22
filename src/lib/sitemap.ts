import { routing } from "@/i18n/routing";
import { PUBLIC_PATHS } from "./seo";

/** One tree of pages for every language, in the order of the sitemap. */
export const SITEMAP_ENTRIES = routing.locales.flatMap((locale) => PUBLIC_PATHS.map((path) => ({ locale, path })));

const depthOf = (path: string) => path.split("/").length - 1;

/** Draws the lines of a tree in front of every path. Pages must follow their parent. */
export function drawBranches(paths: readonly string[]): string[] {
  return paths.map((path, index) => {
    const following = paths.slice(index + 1).map(depthOf);
    const continues = (level: number) => following.find((depth) => depth <= level) === level;
    const depth = depthOf(path);
    return Array.from({ length: depth }, (_, parent) => {
      const level = parent + 1;
      if (level === depth) return continues(level) ? "├─ " : "└─ ";
      return continues(level) ? "│  " : "   ";
    }).join("");
  });
}
