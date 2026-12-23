import { useCallback, useEffect, useRef, useState } from "react";

type State<T> = { data?: T; error?: unknown };

/** Loads data when the component appears and again whenever `load` changes, so `load` must be stable. */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({});

  const clears = useRef(0);

  const reload = useCallback(() => {
    const before = clears.current;
    return load().then(
      (data) => {
        if (clears.current === before) setState({ data });
      },
      (error: unknown) => {
        if (clears.current === before) setState((previous) => ({ ...previous, error }));
      },
    );
  }, [load]);

  /** Also drops the answers that are still on their way. */
  const clear = useCallback(() => {
    clears.current++;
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
