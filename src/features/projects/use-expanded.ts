import { useEffect, useState } from "react";

import { isStringArray, withStorage } from "@/lib/storage";

const KEY = "expanded-projects";

/** Which projects show their texts, also after a reload. Opening a project expands it, and only the person collapses it. */
export function useExpanded(openedId: string) {
  const [ids, setIds] = useState<string[]>(() => {
    const value: unknown = withStorage(() => JSON.parse(localStorage.getItem(KEY) ?? "[]"), []);
    return isStringArray(value) ? value : [];
  });
  useEffect(() => withStorage(() => localStorage.setItem(KEY, JSON.stringify(ids)), undefined), [ids]);

  const [lastOpenedId, setLastOpenedId] = useState<string>();
  if (openedId !== lastOpenedId) {
    setLastOpenedId(openedId);
    if (!ids.includes(openedId)) setIds([...ids, openedId]);
  }

  const isExpanded = (id: string) => ids.includes(id);
  const toggleExpanded = (id: string) =>
    setIds(isExpanded(id) ? ids.filter((other) => other !== id) : [...ids, id]);
  return { isExpanded, toggleExpanded };
}
