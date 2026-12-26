import { useState } from "react";
import { withStorage } from "@/lib/storage";

export const MAX_GAIN = 8;
const KEY = "microphone-gain";

/** How many times louder the microphone is recorded. The browser remembers it, as the microphone stays the same. */
export function useMicrophoneGain() {
  const [gain, setGain] = useState(() => {
    const saved = withStorage(() => Number(localStorage.getItem(KEY)), 1);
    return saved >= 1 && saved <= MAX_GAIN ? saved : 1;
  });

  function change(next: number) {
    setGain(next);
    withStorage(() => localStorage.setItem(KEY, String(next)), undefined);
  }

  return [gain, change] as const;
}
