"use client";

import { useState } from "react";
import { useErrorText } from "@/lib/use-error-text";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { card, container } from "@/components/styles";
import { useSession } from "@/features/session/session";
import { SignInButtons } from "@/features/session/sign-in-buttons";
import { Link, usePathname } from "@/i18n/navigation";

const PAGES = ["subscriptions", "keys", "support"] as const;
const item = "rounded-xl px-3 py-2.5 text-start transition-colors hover:bg-accent-soft";

/** The personal account: who has signed in and the pages on one side, the open page on the other. */
export function Portal({ children }: { children: ReactNode }) {
  const t = useTranslations("portal");
  const errorText = useErrorText();
  const [exitError, setExitError] = useState<unknown>();
  const tAccount = useTranslations("account");
  const pathname = usePathname();
  const { session, isSignedIn, isLoaded, signOut } = useSession();
  const name = session?.displayName ?? session?.email;

  if (!isLoaded) return <div className="min-h-[70dvh]" />;
  if (!session || !isSignedIn) {
    return (
      <div className={`${container} min-h-[70dvh] py-14`}>
        <div className={`${card} mx-auto grid max-w-md justify-items-center gap-4 p-6`}>
          <h1 className="text-xl font-semibold">{tAccount("notSignedIn")}</h1>
          <SignInButtons />
        </div>
      </div>
    );
  }

  return (
    <div className={`${container} grid min-h-[70dvh] content-start gap-6 py-10 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-10 lg:py-14`}>
      <aside className={`${card} grid content-start gap-4 p-4`}>
        <div className="flex items-center gap-3">
          <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-lg font-medium text-on-accent uppercase">
            {[...(name ?? "")][0]}
          </span>
          <div className="min-w-0">
            <p className="truncate font-medium">{session.displayName}</p>
            {session.email && <p className="truncate text-sm text-muted">{session.email}</p>}
          </div>
        </div>
        <nav aria-label={tAccount("title")} className="grid gap-1 border-t border-line pt-4">
          {PAGES.map((page) => (
            <Link
              key={page}
              href={`/account/${page}`}
              aria-current={pathname === `/account/${page}` ? "page" : undefined}
              className={`${item} aria-[current=page]:bg-accent-soft aria-[current=page]:font-medium`}
            >
              {t(page)}
            </Link>
          ))}
          <button type="button" onClick={() => void signOut().catch(setExitError)} className={item}>
            {tAccount("signOut")}
          </button>
          {exitError !== undefined && <p role="alert">{errorText(exitError)}</p>}
        </nav>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
