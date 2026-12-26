import type { Session } from "./models";

export function accountOf(session?: Session | null) {
  if (!session) return undefined;
  // Older servers did not return an opaque account identifier.
  return session.isGuest ? true : session.accountId ?? session.email ?? session.displayName ?? false;
}

export function createScope() {
  let owner = new AbortController();
  return {
    current: () => owner.signal,
    rotate() {
      owner.abort();
      owner = new AbortController();
    },
  };
}
