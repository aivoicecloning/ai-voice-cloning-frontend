const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

type Preferences = {
  read(): string | null;
  save(value: string): void;
  forgetVisitor(): void;
  watch(update: () => void): () => void;
  now(): number;
  privacyControl(): boolean;
  region(): Promise<{ country: string | null }>;
};

type State = {
  /** Undefined until it is known, null when nobody can tell. */
  country: string | null | undefined;
  /** Whether visits may be counted. Undefined until the person has chosen. */
  choice: boolean | undefined;
  /** The question is shown again from the footer. */
  isOpen: boolean;
};

export const UNKNOWN: State = { country: undefined, choice: undefined, isOpen: false };
export function createConsentStore(io: Preferences) {
  let state = UNKNOWN;
  const listeners = new Set<() => void>();
  let unwatch: (() => void) | undefined;
  let regionRequested = false;
  let volatileChoice = false;

  function change(next: Partial<State>) {
    state = { ...state, ...next };
    listeners.forEach(listener => listener());
  }

  function readChoice() {
    if (volatileChoice) return;
    try {
      const { analytics, at } = JSON.parse(io.read() ?? "{}");
      const age = io.now() - at;
      change({ choice: typeof analytics === "boolean" && age >= 0 && age < YEAR_MS ? analytics : undefined });
    } catch {
      if (state.choice !== false) change({ choice: undefined });
    }
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    if (!unwatch) {
      readChoice();
      unwatch = io.watch(readChoice);
    }
    if (!regionRequested) {
      regionRequested = true;
      io.region().then(({ country }) => change({ country }), () => change({ country: null }));
    }
    return () => {
      listeners.delete(listener);
      if (!listeners.size) {
        unwatch?.();
        unwatch = undefined;
      }
    };
  }

  function saveChoice(analytics: boolean) {
    change({ choice: analytics, isOpen: false });
    try {
      io.save(JSON.stringify({ analytics, at: io.now() }));
      volatileChoice = false;
    } catch {
      // Preserve the decision even if storage becomes unavailable.
      volatileChoice = true;
    }
    if (!analytics) {
      try { io.forgetVisitor(); } catch { /* Storage blocked. */ }
    }
  }

  const isAllowed = (current = state) => current.choice ?? (current.country === "US" && !io.privacyControl());
  return {
    subscribe, saveChoice, isAllowed, snapshot: () => state,
    openConsent: () => change({ isOpen: true }),
    closeConsent: () => change({ isOpen: false }),
  };
}
