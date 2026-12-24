"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, use, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { announceChange } from "@/lib/announce-change";
import { api, type Session, type SignInMethod, type SignInToken } from "@/lib/api";
import { OWN, sessionQuery } from "@/lib/queries";
import { reload } from "@/lib/query-client";
import { forgetUnfinished } from "@/lib/unfinished";

const { queryKey: SESSION } = sessionQuery;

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
  const client = useQueryClient();
  // The page works without a session, so a failure here is not shown.
  const { data: session = null, isPending } = useQuery(sessionQuery);
  const isLoaded = !isPending;
  const [signInError, setSignInError] = useState<unknown>();

  const account = session?.email ?? session?.displayName ?? session?.isGuest;
  useEffect(announceChange, [account]);

  const last = useRef<{ account: typeof account }>(undefined);
  useEffect(() => {
    if (!isLoaded) return;
    const previous = last.current;
    last.current = { account };
    if (!previous || previous.account === account) return;
    const [isSignedIn, wasSignedIn] = [account, previous.account].map((value) => typeof value === "string");
    // Somebody else has signed in in another tab, so this page starts anew.
    if (isSignedIn && wasSignedIn) window.location.reload();
    // A guest who signs in keeps everything.
    else if (isSignedIn) void reload(OWN);
    // The next person at this computer must not see what belongs to the account.
    else if (previous.account !== undefined) void client.resetQueries({ queryKey: OWN });
  }, [client, isLoaded, account]);

  const value = useMemo(() => {
    async function changeSession(next: Session | null) {
      // An answer that was requested before describes the previous account.
      await client.cancelQueries({ queryKey: SESSION });
      client.setQueryData(SESSION, next);
    }

    return {
      session,
      isSignedIn: session !== null && !session.isGuest,
      isLoaded,
      account,
      signInError,
      setSignInError,
      refresh: () => client.refetchQueries({ queryKey: SESSION }, { throwOnError: true }),
      ensure: async () => {
        if (client.getQueryData(SESSION)) return;
        const started = await api.startSession();
        // The person may have signed in meanwhile.
        if (!client.getQueryData(SESSION)) await changeSession(started);
      },
      signIn: async (method: SignInMethod, token: SignInToken) => {
        setSignInError(undefined);
        try {
          await changeSession(await api.signIn(method, token));
        } catch (reason) {
          setSignInError(reason);
          throw reason;
        }
      },
      signOut: async () => {
        await api.signOut();
        forgetUnfinished();
        await changeSession(null);
      },
      deleteAccount: async () => {
        await api.deleteAccount();
        forgetUnfinished();
        await changeSession(null);
      },
    };
  }, [client, session, isLoaded, account, signInError]);

  return <SessionContext value={value}>{children}</SessionContext>;
}
