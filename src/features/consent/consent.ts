import { useSyncExternalStore } from "react";
import { api } from "@/lib/api";

const CHOICE_KEY = "consent";
/** Names the browser in the statistics. */
export const VISITOR_KEY = "visitor";
const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

type State = {
  /** Undefined until it is known, null when nobody can tell. */
  country: string | null | undefined;
  /** Whether visits may be counted. Undefined until the person has chosen. */
  choice: boolean | undefined;
  /** The question is shown again from the footer. */
  isOpen: boolean;
};

const UNKNOWN: State = { country: undefined, choice: undefined, isOpen: false };
let state = UNKNOWN;
let isStarted = false;
const listeners = new Set<() => void>();

function change(next: Partial<State>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

/** After a year the question is asked again. */
function readChoice(): boolean | undefined {
  try {
    const { analytics, at } = JSON.parse(localStorage.getItem(CHOICE_KEY) ?? "{}");
    return typeof analytics === "boolean" && Date.now() - at < YEAR_MS ? analytics : undefined;
  } catch {
    return undefined;
  }
}

function start() {
  isStarted = true;
  change({ choice: readChoice() });
  // The choice counts in all tabs at once.
  window.addEventListener("storage", ({ key }) => {
    if (key === CHOICE_KEY) change({ choice: readChoice() });
  });
  api.getRegion().then(
    ({ country }) => change({ country }),
    () => change({ country: null }),
  );
}

export function saveChoice(analytics: boolean) {
  localStorage.setItem(CHOICE_KEY, JSON.stringify({ analytics, at: Date.now() }));
  if (!analytics) localStorage.removeItem(VISITOR_KEY);
  change({ choice: analytics, isOpen: false });
}

export const openConsent = () => change({ isOpen: true });
export const closeConsent = () => change({ isOpen: false });

/**
 * In the USA visits are counted until the person objects, there or in the settings of the browser. Everywhere else, also
 * where the country is not known, nothing is counted until the person agrees.
 */
const isAllowed = ({ country, choice }: State) =>
  choice ?? (country === "US" && !(navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl);

export const isCountingAllowed = () => isAllowed(state);

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!isStarted) start();
  return () => listeners.delete(listener);
}

export function useConsent() {
  const current = useSyncExternalStore(subscribe, () => state, () => UNKNOWN);
  const { country, choice, isOpen } = current;
  return {
    country,
    choice,
    isAllowed: current !== UNKNOWN && isAllowed(current),
    isAsked: isOpen || (country !== undefined && country !== "US" && choice === undefined),
    canClose: choice !== undefined || country === "US",
    isUsa: country === "US",
    isRussia: country === "RU",
    isCountryKnown: country !== undefined,
  };
}
