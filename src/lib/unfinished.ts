import { useEffect, useEffectEvent, useRef } from "react";
import { isStringArray, withStorage } from "./storage";

type Fields = {
  text: string;
  speech: { voiceId?: string; language: string };
  draft: { textId?: string; text: string; selectedIds: string[] };
};
type Owner = string | boolean | undefined;
type Entry = { owner: Owner; project?: string; value: unknown };
const KEY = "unfinished";
const sources = new Map<string, () => Entry>();
/** How many times something was kept since the document was opened. */
let timesKept = 0;
const optionalString = (value: unknown) => value === undefined || typeof value === "string";

export function validField<K extends keyof Fields>(name: K, value: unknown): value is Fields[K] {
  if (name === "text") return typeof value === "string";
  if (!value || typeof value !== "object") return false;
  if (name === "speech") return "language" in value && typeof value.language === "string" &&
    (!("voiceId" in value) || optionalString(value.voiceId));
  return "text" in value && typeof value.text === "string" &&
    "selectedIds" in value && isStringArray(value.selectedIds) &&
    (!("textId" in value) || optionalString(value.textId));
}

let ready: (() => void) | undefined;
export const waitForText = () => sources.has("text") ? Promise.resolve() :
  new Promise<void>(resolve => { ready = resolve; });

export function keepUnfinished() {
  timesKept++;
  withStorage(() => {
    const fields = Object.fromEntries([...sources].map(([name, get]) => [name, get()]));
    sessionStorage.setItem(KEY, JSON.stringify({ fields, at: Date.now() }));
  }, undefined);
}

export const forgetUnfinished = () => withStorage(() => sessionStorage.removeItem(KEY), undefined);

function take<K extends keyof Fields>(name: K, owner: Owner, project?: string): Fields[K] | undefined {
  return withStorage(() => {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    if (!saved) return;
    if (!Number.isFinite(saved.at) || Date.now() - saved.at > 3600000 || !saved.fields) {
      forgetUnfinished();
      return;
    }
    const field = saved.fields[name];
    if (!field) return;
    delete saved.fields[name];
    if (Object.keys(saved.fields).length) sessionStorage.setItem(KEY, JSON.stringify(saved));
    else sessionStorage.removeItem(KEY);
    const value: unknown = field.value;
    if (field.owner === owner && field.project === project && validField(name, value)) return value;
  }, undefined);
}

export function useUnfinished<K extends keyof Fields>(
  name: K, value: Fields[K], restore: (value: Fields[K]) => void,
  { account, isLoaded }: { account: Owner; isLoaded: boolean }, project?: string,
) {
  const get = useEffectEvent(() => ({ value, owner: account, project }));
  const give = useEffectEvent(restore);
  const keptBefore = useRef(0);
  useEffect(() => {
    keptBefore.current = timesKept;
    const source = () => get();
    sources.set(name, source);
    if (name === "text") {
      ready?.();
      ready = undefined;
    }
    return () => {
      if (sources.get(name) === source) sources.delete(name);
    };
  }, [name]);
  useEffect(() => {
    // What was kept later is meant for the next page. This one may still be here when the session gets loaded.
    if (!isLoaded || keptBefore.current !== timesKept) return;
    const kept = take(name, account, project);
    if (kept !== undefined) give(kept);
  }, [name, account, isLoaded, project]);
}
