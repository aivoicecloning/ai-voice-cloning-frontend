"use client";

import { useEffect, useRef } from "react";
import { site } from "@/lib/site";
import { useSession } from "./session";
import { useGoogle } from "./use-google";

const DELAY_MS = 5000;

/** Offers visitors to sign in with one click. After a refusal Google itself decides when to offer again. */
export function GoogleOneTap() {
  return site.googleClientId ? <Prompt /> : null;
}

function Prompt() {
  const google = useGoogle();
  const { isLoaded, isSignedIn } = useSession();
  // One offer for a visit, and none right after signing out.
  const isDone = useRef(false);

  useEffect(() => {
    if (!google || !isLoaded || isDone.current) return;
    if (isSignedIn) {
      isDone.current = true;
      return;
    }
    const timer = setInterval(() => {
      // Does not disturb while a window is open, for example during the recording of a voice.
      if (document.querySelector("dialog[open]")) return;
      clearInterval(timer);
      isDone.current = true;
      google.prompt();
    }, DELAY_MS);
    return () => clearInterval(timer);
  }, [google, isLoaded, isSignedIn]);

  useEffect(() => {
    if (isSignedIn) google?.cancel();
  }, [google, isSignedIn]);

  return null;
}
