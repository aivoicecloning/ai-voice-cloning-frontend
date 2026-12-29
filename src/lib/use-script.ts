import { useEffect, useState } from "react";

const scripts = new Map<string, Promise<boolean>>();

/**
 * Tells whether the script has loaded. A failed one is requested again by the next caller. next/script does not suit
 * here: of several components with one script it does not tell all of them when the script is ready.
 */
export function loadScript(src: string): Promise<boolean> {
  const known = scripts.get(src);
  if (known) return known;
  const loading = new Promise<boolean>((resolve) => {
    const element = document.createElement("script");
    element.src = src;
    element.onload = () => resolve(true);
    element.onerror = () => {
      scripts.delete(src);
      resolve(false);
    };
    document.body.append(element);
  });
  scripts.set(src, loading);
  return loading;
}

/** Undefined while the script is loading, then whether it has loaded. Without an address nothing is loaded. */
export function useScript(src: string | undefined): boolean | undefined {
  const [result, setResult] = useState<{ src: string; ready: boolean }>();

  useEffect(() => {
    if (!src) return;
    let current = true;
    void loadScript(src).then(ready => { if (current) setResult({ src, ready }); });
    return () => { current = false; };
  }, [src]);

  return result && result.src === src ? result.ready : undefined;
}
