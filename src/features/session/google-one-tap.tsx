"use client";

import { useEffect, useEffectEvent, useRef } from "react";
import { useConsent } from "@/features/consent/consent";
import { site } from "@/lib/site";
import { useScript } from "@/lib/use-script";
import { GOOGLE_SCRIPT, subscribeOneTap } from "./google";
import { useSession } from "./session";
import { useSignIn } from "./use-sign-in";

const DELAY_MS = 5000;

/** Google puts its offer on top of windows and menus in the header, where it would catch the clicks meant for them. */
const OPENED = "dialog[open], header details[open]";

/** Offers visitors to sign in with one click. After a refusal Google itself decides when to offer again. */
export function GoogleOneTap() {
  const { isCountryKnown, isRussia } = useConsent();
  // In Russia the person has to agree in the form first, and this offer has no form.
  return site.googleClientId && isCountryKnown && !isRussia ? <Prompt /> : null;
}

function Prompt() {
  const loaded = useScript(GOOGLE_SCRIPT);
  const { isLoaded, isSignedIn } = useSession();
  const signIn = useSignIn();
  // One offer for a visit, and none right after signing out.
  const isDone = useRef(false);
  // It changes with every page, and an offer that is already shown has to stay.
  const accept = useEffectEvent((idToken: string) => signIn("google", { idToken }));

  useEffect(() => {
    if (!loaded || !isLoaded) return;
    if (isSignedIn) {
      isDone.current = true;
      return;
    }
    if (isDone.current) return;
    let oneTap;
    try {
      oneTap = subscribeOneTap(site.googleClientId, (idToken) => accept(idToken));
    } catch {
      // A privacy extension can leave the SDK unavailable.
      return;
    }
    if (!oneTap) return;
    const timer = setInterval(() => {
      if (document.querySelector(OPENED)) return;
      clearInterval(timer);
      isDone.current = true;
      oneTap.prompt();
    }, DELAY_MS);
    const observer = new MutationObserver(() => {
      if (document.querySelector(OPENED)) oneTap.cancel();
    });
    observer.observe(document.body, { subtree: true, attributeFilter: ["open"] });
    return () => {
      clearInterval(timer);
      observer.disconnect();
      oneTap.dispose();
    };
  }, [loaded, isLoaded, isSignedIn]);

  return null;
}
