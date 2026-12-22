"use client";

import { useTranslations } from "next-intl";
import { Dropdown } from "@/components/dropdown";
import { Icon } from "@/components/icons";
import { Link } from "@/i18n/navigation";
import { FREE_LIMITS } from "@/lib/site";
import { GoogleButton } from "./google-button";
import { useSession } from "./session";

const item = "rounded-lg px-2 py-2 text-start transition-colors hover:bg-accent-soft";

export function AccountMenu() {
  const t = useTranslations("account");
  const { session, isSignedIn, signOut, deleteAccount } = useSession();

  function confirmDeletion() {
    if (window.confirm(t("deleteConfirm"))) void deleteAccount().then(() => window.location.reload());
  }

  return (
    <Dropdown label={t("title")} trigger={<Icon name="user" />}>
      <div className="grid gap-3">
        {session && isSignedIn ? (
          <div>
            <p className="font-medium">{session.displayName}</p>
            <p className="truncate text-sm text-muted">{session.email}</p>
          </div>
        ) : (
          <>
            <p className="text-[15px]">{t("guest", { tokens: FREE_LIMITS.signUpTokens })}</p>
            <GoogleButton />
            <p className="text-sm text-muted">{t("retention")}</p>
          </>
        )}
        {session && (
          <div className="-mx-2 flex flex-col border-t border-line pt-3 text-[15px]">
            {isSignedIn && (
              <p className="px-2 pb-2 text-lg font-semibold tabular-nums">{t("balance", { tokens: session.balance })}</p>
            )}
            <Link href="/pricing" className={item}>
              {t("buy")}
            </Link>
            {session.isAdmin && (
              <Link href="/admin" className={item}>
                {t("analytics")}
              </Link>
            )}
            {isSignedIn && (
              <button type="button" onClick={() => void signOut()} className={item}>
                {t("signOut")}
              </button>
            )}
            <button type="button" onClick={confirmDeletion} className={`${item} text-record`}>
              {t("delete")}
            </button>
          </div>
        )}
      </div>
    </Dropdown>
  );
}
