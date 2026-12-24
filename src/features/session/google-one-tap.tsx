"use client";

import { useEffect, useRef } from "react";
import { useConsent } from "@/features/consent/consent";
import { site } from "@/lib/site";
import { useScript } from "@/lib/use-script";
import { GOOGLE_SCRIPT } from "./google";
import { useSession } from "./session";
import { useSignIn } from "./use-sign-in";

const DELAY_MS = 5000;

/** Google puts its offer on top of windows and menus in the header, where it would catch the clicks meant for them. */
const OPENED = "dialog[open], header details[open]";

let isInitialized = false;
let onCredential: (idToken: string) => void = () => {};

function setOnCredential(next: typeof onCredential) {
  onCredential = next;
}

/**
 * Google accepts one configuration for a page, and the page lives on when the language changes. There is nothing to
 * configure when a privacy extension has replaced the script with an empty one.
 */
function getOneTap() {
  const oneTap = window.google?.accounts.id;
  if (oneTap && !isInitialized) {
    isInitialized = true;
    oneTap.initialize({ client_id: site.googleClientId, callback: ({ credential }) => onCredential(credential) });
  }
  return oneTap;
}

/** Offers visitors to sign in with one click. After a refusal Google itself decides when to offer again. */
export function GoogleOneTap() {
  const { isCountryKnown, isRussia } = useConsent();
  // In Russia the person has to agree in the form first, and this offer has no form.
  return site.googleClientId && isCountryKnown && !isRussia ? <Prompt /> : null;
}

function Prompt() {
  const oneTap = useScript(GOOGLE_SCRIPT) ? getOneTap() : undefined;
  const { isLoaded, isSignedIn } = useSession();
  const signIn = useSignIn();
  // One offer for a visit, and none right after signing out.
  const isDone = useRef(false);

  useEffect(() => setOnCredential((idToken) => signIn("google", { idToken })), [signIn]);

  useEffect(() => {
    if (!oneTap || !isLoaded || isDone.current) return;
    if (isSignedIn) {
      isDone.current = true;
      return;
    }
    const timer = setInterval(() => {
      if (document.querySelector(OPENED)) return;
      clearInterval(timer);
      isDone.current = true;
      oneTap.prompt();
    }, DELAY_MS);
    return () => clearInterval(timer);
  }, [oneTap, isLoaded, isSignedIn]);

  useEffect(() => {
    if (!oneTap) return;
    const observer = new MutationObserver(() => {
      if (document.querySelector(OPENED)) oneTap.cancel();
    });
    observer.observe(document.body, { subtree: true, attributeFilter: ["open"] });
    return () => observer.disconnect();
  }, [oneTap]);

  useEffect(() => {
    if (isSignedIn) oneTap?.cancel();
  }, [oneTap, isSignedIn]);

  return null;
}
