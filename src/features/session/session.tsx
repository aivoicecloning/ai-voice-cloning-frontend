"use client";

import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, type Session } from "@/lib/api";

type SessionContextValue = {
  /** Null until it is loaded and for visitors who have not done anything yet. */
  session: Session | null;
  refresh: () => Promise<void>;
  /** Creates a guest account if there is no account, so that visitors can start without signing up. */
  ensure: () => Promise<void>;
  signIn: (idToken: string) => Promise<void>;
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
  const hasSession = session !== null;

  const refresh = useCallback(() => api.getSession().then(setSession), []);

  useEffect(() => {
    // The page works without a session, so a failure here is not shown.
    refresh().catch(() => {});
  }, [refresh]);

  const value = useMemo(
    () => ({
      session,
      refresh,
      ensure: async () => {
        if (!hasSession) setSession(await api.startSession());
      },
      signIn: async (idToken: string) => setSession(await api.signInWithGoogle(idToken)),
      signOut: async () => {
        await api.signOut();
        setSession(null);
      },
      deleteAccount: async () => {
        await api.deleteAccount();
        setSession(null);
      },
    }),
    [session, hasSession, refresh],
  );

  return <SessionContext value={value}>{children}</SessionContext>;
}
