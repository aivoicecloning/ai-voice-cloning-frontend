"use client";

import { useTranslations } from "next-intl";
import { Dropdown } from "@/components/dropdown";
import { Icon } from "@/components/icons";
import { usePaywall } from "@/features/pricing/paywall-provider";
import { Link } from "@/i18n/navigation";
import { FREE_LIMITS } from "@/lib/site";
import { useSession } from "./session";
import { SignInButtons } from "./sign-in-buttons";
import { Subscription } from "./subscription";

const item = "rounded-lg px-2 py-2 text-start transition-colors hover:bg-accent-soft";

export function AccountMenu() {
  const t = useTranslations("account");
  const { session, isSignedIn, isLoaded, signOut } = useSession();
  const openPaywall = usePaywall();

  return (
    <Dropdown label={t("title")} trigger={<Icon name="user" />}>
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
        {session?.subscription && <Subscription {...session.subscription} />}
        {session && (
          <div className="-mx-2 flex flex-col border-t border-line pt-3 text-[15px]">
            {isSignedIn && (
              <p className="px-2 pb-2 text-lg font-semibold tabular-nums">{t("balance", { tokens: session.balance })}</p>
            )}
            <button type="button" data-closes onClick={() => openPaywall()} className={item}>
              {t("buy")}
            </button>
            {session.isAdmin && (
              <Link href="/admin" className={item}>
                {t("analytics")}
              </Link>
            )}
            <Link href="/settings" className={item}>
              {t("settings")}
            </Link>
            {isSignedIn && (
              <button type="button" onClick={() => void signOut()} className={item}>
                {t("signOut")}
              </button>
            )}
          </div>
        )}
      </div>
    </Dropdown>
  );
}
