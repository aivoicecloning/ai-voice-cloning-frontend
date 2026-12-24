"use client";

import { useLayoutEffect } from "react";

declare global {
  interface Window {
    /** The button pressed last. It is set by a script in the head of the page, which runs before all others. */
    earlyPress?: HTMLButtonElement | null;
  }
}

const AGAIN_AFTER_MS = 100;

/** Buttons are shown before their scripts are loaded. A press that comes too early is repeated until the button reacts. */
export function EarlyPress() {
  // A press can bring the page to life by itself. An ordinary effect would come too late to see that it has arrived.
  useLayoutEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    function arrive() {
      clearTimeout(timer);
      window.earlyPress = null;
    }

    /** From now on React lets a press through to the button only when the button reacts. */
    function watch() {
      clearTimeout(timer);
      const button = window.earlyPress;
      if (!button) return;
      button.addEventListener("click", arrive, { once: true });
      timer = setTimeout(() => button.click(), AGAIN_AFTER_MS);
    }

    watch();
    window.addEventListener("click", watch, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("click", watch, true);
    };
  }, []);

  return null;
}
