import { useEffect, useState } from "react";
import { withStorage } from "@/lib/storage";

const KEY = "projects-collapsed";

/** Whether the panel with the projects is only a narrow strip, also after a reload. */
export function useCollapsed() {
  const [isCollapsed, setIsCollapsed] = useState(() => withStorage(() => localStorage.getItem(KEY) === "true", false));
  useEffect(() => withStorage(() => localStorage.setItem(KEY, String(isCollapsed)), undefined), [isCollapsed]);
  return [isCollapsed, setIsCollapsed] as const;
}
