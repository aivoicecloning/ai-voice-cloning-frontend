"use client";

import { useState } from "react";
import { useErrorText } from "@/lib/use-error-text";
import { useTranslations } from "next-intl";
import { Dropdown } from "@/components/dropdown";
import { Icon } from "@/components/icons";
import { secondaryButton } from "@/components/styles";
import { usePaywall } from "@/features/pricing/paywall-provider";
import { Link } from "@/i18n/navigation";
import { FREE_LIMITS } from "@/lib/site";
import { useSession } from "./session";
import { SignInButtons } from "./sign-in-buttons";
import { Subscription } from "./subscription";

const item = "rounded-lg px-2 py-2 text-start transition-colors hover:bg-accent-soft";
const DOCUMENTS = ["terms", "privacy", "refund"] as const;

export function AccountMenu() {
  const errorText = useErrorText();
  const [exitError, setExitError] = useState<unknown>();
  const t = useTranslations("account");
  const tNav = useTranslations("nav");
  const tPortal = useTranslations("portal");
  const { session, isSignedIn, isLoaded, signOut } = useSession();
  const openPaywall = usePaywall();

  return (
    <Dropdown
      label={t("title")}
      trigger={<Icon name="user" />}
      panelClassName="end-0 max-h-[calc(100dvh-5rem)] w-[min(18rem,calc(100vw-4.5rem))] overflow-y-auto p-4"
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
        {session && isSignedIn ? (
          <div>
            <p className="font-medium">{session.displayName}</p>
            {session.email && <p className="truncate text-sm text-muted">{session.email}</p>}
          </div>
        ) : isLoaded ? (
          <>
            <p className="font-medium">{t("notSignedIn")}</p>
            <p className="text-[15px]">{t("guest", { tokens: FREE_LIMITS.signUpTokens })}</p>
            <SignInButtons />
            <p className="text-sm text-muted">{t("retention")}</p>
          </>
        ) : null}
        {session?.subscription && (
          <div className="grid gap-3 border-t border-line pt-3">
            <Subscription {...session.subscription} />
            <Link href="/account/subscriptions" className={secondaryButton}>
              {t("manageSubscription")}
            </Link>
          </div>
        )}
        {isLoaded && (
          <Link href="/account/support" className={secondaryButton}>
            {t("contact")}
          </Link>
        )}
        {session && (
          <div className="-mx-2 flex flex-col border-t border-line pt-3 text-[15px]">
            {isSignedIn && (
              <p className="px-2 pb-2 text-lg font-semibold tabular-nums">{t("balance", { tokens: session.balance })}</p>
            )}
            <button type="button" data-closes onClick={() => openPaywall()} className={item}>
              {t("buy")}
            </button>
            {isSignedIn && (
              <Link href="/account/keys" className={item}>
                {tPortal("keys")} · MCP
              </Link>
            )}
            {session.isAdmin && (
              <Link href="/admin" className={item}>
                {t("analytics")}
              </Link>
            )}
            <Link href="/settings" className={item}>
              {t("settings")}
            </Link>
          </div>
        )}
        <div className="-mx-2 flex flex-col border-t border-line pt-3 text-[15px]">
          {DOCUMENTS.map((page) => (
            <Link key={page} href={`/${page}`} prefetch={false} className={item}>
              {tNav(page)}
            </Link>
          ))}
          {isSignedIn && (
            <button type="button" onClick={() => void signOut().catch(setExitError)} className={item}>
              {t("signOut")}
            </button>
          )}
          {exitError !== undefined && <p role="alert">{errorText(exitError)}</p>}
        </div>
      </div>
    </Dropdown>
  );
}
