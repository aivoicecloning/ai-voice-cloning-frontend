import { useEffect, useState } from "react";

const PAUSE_MS = 300;

export function useDebounced(typed: string): string {
  const [value, setValue] = useState(typed.trim());
  useEffect(() => {
    const timer = setTimeout(() => setValue(typed.trim()), PAUSE_MS);
    return () => clearTimeout(timer);
  }, [typed]);
  return value;
}
