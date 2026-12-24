"use client";

import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { announceChange } from "@/lib/announce-change";
import { api, type Session, type SignInMethod, type SignInToken } from "@/lib/api";
import { forgetUnfinished } from "@/lib/unfinished";

type SessionContextValue = {
  /** Null until it is loaded and for visitors who have not done anything yet. */
  session: Session | null;
  isSignedIn: boolean;
  /** False until it is known whether the person has signed in. */
  isLoaded: boolean;
  /** Changes together with the account. Only guests have neither an email nor a name, they get "true". */
  account: string | boolean | undefined;
  /** Why the last attempt to sign in failed. */
  signInError: unknown;
  setSignInError: (reason: unknown) => void;
  refresh: () => Promise<void>;
  /** Creates a guest account if there is no account, so that visitors can save a voice before signing in. */
  ensure: () => Promise<void>;
  signIn: (method: SignInMethod, token: SignInToken) => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function useSession(): SessionContextValue {
  const value = use(SessionContext);
  if (!value) throw new Error("SessionProvider is missing");
  return value;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [signInError, setSignInError] = useState<unknown>();
  const hasSession = session !== null;

  // An answer that was requested before the account changed describes the previous account.
  const changes = useRef(0);
  const changeSession = useCallback((next: Session | null) => {
    changes.current++;
    setSession(next);
  }, []);

  const refresh = useCallback(async () => {
    const before = changes.current;
    const loaded = await api.getSession();
    if (changes.current === before) setSession(loaded);
  }, []);

  useEffect(() => {
    // The page works without a session, so a failure here is not shown.
    refresh()
      .catch(() => {})
      .finally(() => setIsLoaded(true));
  }, [refresh]);

  const account = session?.email ?? session?.displayName ?? session?.isGuest;
  useEffect(announceChange, [account]);

  const value = useMemo(
    () => ({
      session,
      isSignedIn: session !== null && !session.isGuest,
      isLoaded,
      account,
      signInError,
      setSignInError,
      refresh,
      ensure: async () => {
        if (hasSession) return;
        const before = changes.current;
        const started = await api.startSession();
        if (changes.current === before) changeSession(started);
      },
      signIn: async (method: SignInMethod, token: SignInToken) => {
        setSignInError(undefined);
        try {
          changeSession(await api.signIn(method, token));
        } catch (reason) {
          setSignInError(reason);
          throw reason;
        }
      },
      signOut: async () => {
        await api.signOut();
        forgetUnfinished();
        changeSession(null);
      },
      deleteAccount: async () => {
        await api.deleteAccount();
        forgetUnfinished();
        changeSession(null);
      },
    }),
    [session, isLoaded, account, signInError, hasSession, refresh, changeSession],
  );

  return <SessionContext value={value}>{children}</SessionContext>;
}
