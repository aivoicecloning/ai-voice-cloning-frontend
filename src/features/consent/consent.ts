import { useSyncExternalStore } from "react";
import { createRequest } from "@/lib/http";
import { createConsentStore, UNKNOWN } from "./consent-store";

const CHOICE_KEY = "consent";
export const VISITOR_KEY = "visitor";

// Shared by the footer and the studio. Browser access starts only on subscription.
const store = createConsentStore({
  now: Date.now,
  read: () => localStorage.getItem(CHOICE_KEY),
  save: value => localStorage.setItem(CHOICE_KEY, value),
  forgetVisitor: () => localStorage.removeItem(VISITOR_KEY),
  region: () => createRequest(fetch)("GET", "region"),
  privacyControl: () => "globalPrivacyControl" in navigator && navigator.globalPrivacyControl === true,
  watch(update) {
    const listener = ({ key }: StorageEvent) => {
      if (key === CHOICE_KEY || key === null) update();
    };
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  },
});

export const { saveChoice, openConsent, closeConsent, isAllowed: isCountingAllowed } = store;

export function useConsent() {
  const current = useSyncExternalStore(store.subscribe, store.snapshot, () => UNKNOWN);
  const { country, choice, isOpen } = current;
  return {
    country,
    choice,
    isAllowed: current !== UNKNOWN && store.isAllowed(current),
    isAsked: isOpen || (country !== undefined && country !== "US" && choice === undefined),
    canClose: choice !== undefined || country === "US",
    isUsa: country === "US",
    isRussia: country === "RU",
    isCountryKnown: country !== undefined,
  };
}
