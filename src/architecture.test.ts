import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import ts from "typescript";
import { expect, test } from "vitest";

const ROOT = resolve("src");
/** A feature may use only those before it. */
const FEATURES = ["consent", "analytics", "session", "pricing", "studio", "projects", "portal", "admin"];

type Graph = Map<string, string[]>;

function resolveImport(from: string, name: string): string | undefined {
  if (!name.startsWith(".") && !name.startsWith("@/")) return undefined;
  const target = name.startsWith("@/") ? join(ROOT, name.slice(2)) : join(dirname(from), name);
  return ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]
    .map((end) => target + end)
    .find((file) => /\.tsx?$/.test(file) && existsSync(file) && statSync(file).isFile());
}

/** Dynamic imports and imports of types count too. */
function readGraph(): Graph {
  const name = (file: string) => relative(ROOT, file).replaceAll("\\", "/");
  const files = readdirSync(ROOT, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file) && !/\.(test|d)\.ts$/.test(file))
    .map((file) => join(ROOT, file));
  return new Map(files.map((file) => {
    const { importedFiles } = ts.preProcessFile(readFileSync(file, "utf8"), true, true);
    const targets = importedFiles.map(({ fileName }) => resolveImport(file, fileName)).filter((target) => target !== undefined);
    return [name(file), targets.map(name)];
  }));
}

function findCycles(graph: Graph): string[] {
  const cycles: string[] = [];
  const done = new Set<string>();
  function visit(file: string, path: string[]) {
    const start = path.indexOf(file);
    if (start >= 0) return void cycles.push([...path.slice(start), file].join(" -> "));
    if (done.has(file)) return;
    for (const next of graph.get(file) ?? []) visit(next, [...path, file]);
    done.add(file);
  }
  for (const file of graph.keys()) visit(file, []);
  return cycles;
}

function findReversed(graph: Graph): string[] {
  const featureOf = (file: string) => /^features\/([^/]+)\//.exec(file)?.[1];
  const isReversed = (from: string, to: string) => {
    const [user, used] = [featureOf(from), featureOf(to)];
    if (to.startsWith("app/")) return !from.startsWith("app/");
    if (!used) return false;
    if (!user) return !from.startsWith("app/");
    return user !== used && FEATURES.indexOf(used) >= FEATURES.indexOf(user);
  };
  return [...graph].flatMap(([from, targets]) => targets.filter((to) => isReversed(from, to)).map((to) => `${from} -> ${to}`));
}

const graph = readGraph();

test("every feature has its place in the order", () => {
  expect(readdirSync(join(ROOT, "features")).sort()).toEqual([...FEATURES].sort());
  // Otherwise the checks below would pass on an empty graph.
  expect(graph.get("features/studio/studio.tsx")).toContain("features/session/session.tsx");
});

test("nothing imports in circles", () => {
  expect(findCycles(graph)).toEqual([]);
  expect(findCycles(new Map([["a", ["b"]], ["b", ["c"]], ["c", ["b"]]]))).toEqual(["b -> c -> b"]);
  expect(findCycles(new Map([["a", ["b", "c"]], ["b", ["c"]], ["c", []]]))).toEqual([]);
});

test("imports lead only from pages to features and from there to the shared parts", () => {
  expect(findReversed(graph)).toEqual([]);
  const wrong: Graph = new Map([
    ["lib/a.ts", ["features/session/session.tsx"]],
    ["components/a.tsx", ["app/_shell/header.tsx"]],
    ["features/session/a.ts", ["features/pricing/plans.ts", "features/consent/consent.ts", "lib/a.ts"]],
    ["app/a.tsx", ["features/admin/users.tsx", "components/a.tsx"]],
  ]);
  expect(findReversed(wrong)).toEqual([
    "lib/a.ts -> features/session/session.tsx",
    "components/a.tsx -> app/_shell/header.tsx",
    "features/session/a.ts -> features/pricing/plans.ts",
  ]);
});
