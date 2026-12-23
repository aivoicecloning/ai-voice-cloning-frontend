import { useEffect, useEffectEvent } from "react";

const KEY = "unfinished";
const sources = new Map<string, () => unknown>();

const read = (): Record<string, unknown> => JSON.parse(sessionStorage.getItem(KEY) ?? "{}");

/** Called before the page is left for the payment, so that the person finds everything in its place afterwards. */
export function keepUnfinished() {
  const kept = Object.fromEntries([...sources].map(([name, get]) => [name, get()]));
  try {
    sessionStorage.setItem(KEY, JSON.stringify(kept));
  } catch {
    // The storage is full. The payment matters more.
  }
}

/** The next person at this computer must not see it. */
export const forgetUnfinished = () => sessionStorage.removeItem(KEY);

/** Gives back what was kept, once. The name must be unique on the page. */
export function useUnfinished<T>(name: string, value: T, restore: (value: T) => void) {
  const get = useEffectEvent(() => value);
  const give = useEffectEvent(restore);

  useEffect(() => {
    const { [name]: kept, ...rest } = read();
    if (kept !== undefined) {
      sessionStorage.setItem(KEY, JSON.stringify(rest));
      give(kept as T);
    }
    const source = () => get();
    sources.set(name, source);
    return () => {
      // The next page may have taken the name already.
      if (sources.get(name) === source) sources.delete(name);
    };
  }, [name]);
}
