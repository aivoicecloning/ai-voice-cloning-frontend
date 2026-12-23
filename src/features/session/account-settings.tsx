"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { card, secondaryButton } from "@/components/styles";
import { FREE_LIMITS } from "@/lib/site";
import { useErrorText } from "@/lib/use-error-text";
import { useSession } from "./session";
import { SignInButtons } from "./sign-in-buttons";

export function AccountSettings() {
  const t = useTranslations("account");
  const errorText = useErrorText();
  const { session, isSignedIn, isLoaded, deleteAccount } = useSession();
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<unknown>();

  async function confirmDeletion() {
    if (!window.confirm(t("deleteConfirm"))) return;
    setError(undefined);
    setIsDeleting(true);
    try {
      await deleteAccount();
      window.location.reload();
    } catch (reason) {
      setError(reason);
      setIsDeleting(false);
    }
  }

  if (!isLoaded) return null;
  return (
    <div className={`${card} mt-8 grid max-w-xl gap-4 p-6`}>
      {session && isSignedIn ? (
        <div>
          <p className="text-lg font-medium break-words">{session.displayName}</p>
          {session.email && <p className="break-words text-muted">{session.email}</p>}
        </div>
      ) : (
        <>
          <p className="text-lg font-medium">{t("notSignedIn")}</p>
          <p>{t("guest", { tokens: FREE_LIMITS.signUpTokens })}</p>
          <SignInButtons />
          <p className="text-sm text-muted">{t("retention")}</p>
        </>
      )}
      {/* Visitors who have not signed in may have saved voices too, so they can delete their data as well. */}
      {session && (
        <div className="border-t border-line pt-4">
          <button
            type="button"
            onClick={() => void confirmDeletion()}
            disabled={isDeleting}
            className={`${secondaryButton} text-record`}
          >
            {t("delete")}
          </button>
        </div>
      )}
      {error !== undefined && (
        <p role="alert" className="text-sm text-record">
          {errorText(error)}
        </p>
      )}
    </div>
  );
}
