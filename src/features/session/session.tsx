"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, use, useEffect, useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { announceChange } from "@/lib/announce-change";
import { useSessionApi } from "@/lib/client-services";
import type { Session, SignInMethod, SignInToken } from "@/lib/models";
import { OWN, SESSION } from "@/lib/queries";
import { accountOf } from "@/lib/account-scope";
import { reload, useAccountScope } from "@/lib/query-client";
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
  const api = useSessionApi();
  const client = useQueryClient();
  const scope = useAccountScope();
  const pending = useRef<Promise<void> | undefined>(undefined);
  const [signInError, setSignInError] = useState<unknown>();

  // Revoke outstanding commands before publishing the next identity, even on a focus refetch.
  const prepare = useCallback((next: Session | null) => {
    const previous = client.getQueryData<Session | null>(SESSION);
    if (previous && (accountOf(previous) !== accountOf(next) || previous.accountId !== next?.accountId)) {
      scope.rotate();
      pending.current = undefined;
      if (!previous.isGuest || !next || next.isGuest) {
        forgetUnfinished();
        void client.resetQueries({ queryKey: OWN });
        if (next && !next.isGuest) window.location.reload();
      } else {
        void reload(client, OWN);
      }
    } else if (previous === null && next && !next.isGuest) {
      void reload(client, OWN);
    }
    return next;
  }, [client, scope]);

  const { data: session = null, isPending } = useQuery({
    queryKey: SESSION,
    refetchOnWindowFocus: "always",
    queryFn: async ({ signal }) => {
      const next = await api.getSession(signal);
      signal.throwIfAborted();
      return prepare(next);
    },
  });
  const isLoaded = !isPending;
  const account = accountOf(session);
  useEffect(announceChange, [account]);

  const actions = useMemo(() => {
    async function changeSession(next: Session | null, ticket: AbortSignal) {
      ticket.throwIfAborted();
      await client.cancelQueries({ queryKey: SESSION });
      ticket.throwIfAborted();
      client.setQueryData(SESSION, prepare(next));
    }
    return {
      refresh: () => client.refetchQueries({ queryKey: SESSION }, { throwOnError: true }),
      ensure: async () => {
        if (client.getQueryData<Session | null>(SESSION)) return;
        const ticket = scope.current();
        pending.current ??= api.startSession().then(async started => {
          if (!client.getQueryData<Session | null>(SESSION)) await changeSession(started, ticket);
        }).finally(() => {
          if (!ticket.aborted) pending.current = undefined;
        });
        await pending.current;
        ticket.throwIfAborted();
      },
      signIn: async (method: SignInMethod, token: SignInToken) => {
        setSignInError(undefined);
        const ticket = scope.current();
        try {
          await changeSession(await api.signIn(method, token), ticket);
        } catch (reason) {
          if (!ticket.aborted) setSignInError(reason);
          throw reason;
        }
      },
      signOut: async () => {
        const ticket = scope.current();
        await api.signOut();
        await changeSession(null, ticket);
      },
      deleteAccount: async () => {
        const ticket = scope.current();
        await api.deleteAccount();
        await changeSession(null, ticket);
      },
    };
  }, [api, client, prepare, scope]);

  const value = useMemo(() => ({
    session, isSignedIn: session !== null && !session.isGuest, isLoaded, account, signInError,
    setSignInError, ...actions,
  }), [session, isLoaded, account, signInError, actions]);

  return <SessionContext value={value}>{children}</SessionContext>;
}
