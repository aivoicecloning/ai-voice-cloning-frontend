import { useCallback, useEffect, useState } from "react";

type State<T> = { data?: T; error?: unknown };

/** Loads data when the component appears and again whenever `load` changes, so `load` must be stable. */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({});

  const reload = useCallback(
    () =>
      load().then(
        (data) => setState({ data }),
        (error: unknown) => setState((previous) => ({ ...previous, error })),
      ),
    [load],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  return { ...state, reload };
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
