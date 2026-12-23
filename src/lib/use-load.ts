import { useCallback, useEffect, useRef, useState } from "react";

type State<T> = { data?: T; error?: unknown };

/** Loads data when the component appears and again whenever `load` changes, so `load` must be stable. */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({});

  const lastStarted = useRef(0);
  const lastShown = useRef(0);

  const reload = useCallback(() => {
    const number = ++lastStarted.current;
    /** Answers can come in another order: an old one must not replace a newer one. */
    const show = (change: (previous: State<T>) => State<T>) => {
      if (number <= lastShown.current) return;
      lastShown.current = number;
      setState(change);
    };
    return load().then(
      (data) => show(() => ({ data })),
      (error: unknown) => show((previous) => ({ ...previous, error })),
    );
  }, [load]);

  /** Also drops the answers that are still on their way. */
  const clear = useCallback(() => {
    lastShown.current = lastStarted.current;
    setState({});
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { ...state, reload, clear };
}

/** Texts can be sent from other tabs, so the data is loaded again when the person comes back to this one. */
export function useReloadOnReturn(reload: () => void) {
  useEffect(() => {
    const onChange = () => {
      if (document.visibilityState === "visible") reload();
    };
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, [reload]);
}
