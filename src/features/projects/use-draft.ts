import { useLayoutEffect, useRef, useState } from "react";

/** What is in the editor. A new text has no identifier yet. */
type Draft = { textId?: string; text: string };

export const NEW_TEXT: Draft = { text: "" };

export function useDraft(projectId: string) {
  const [draft, setDraft] = useState(NEW_TEXT);
  const version = useRef(0);
  useLayoutEffect(() => () => { version.current++; }, [projectId]);

  function replace(next: Draft) {
    version.current++;
    setDraft(next);
  }

  function change(text: string) {
    version.current++;
    setDraft(current => ({ ...current, text }));
  }

  function revision() {
    const ticket = version.current;
    return () => version.current === ticket;
  }

  function attach(textId: string, words?: string) {
    setDraft(current => current.textId === draft.textId && (words === undefined || current.text.trim() === words)
      ? { ...current, textId } : current);
  }

  return { draft, replace, change, revision, attach };
}
