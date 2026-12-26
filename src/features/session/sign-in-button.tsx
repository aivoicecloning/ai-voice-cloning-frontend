"use client";

import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { secondaryButton } from "@/components/styles";
import type { SignInMethod } from "@/lib/models";
import { useScript } from "@/lib/use-script";
import { useSession } from "./session";

type Props = {
  method: SignInMethod;
  /** Has to be loaded before the window can be opened. */
  script: string;
  logo: ReactNode;
  openWindow: () => void;
};

export function SignInButton({ method, script, logo, openWindow }: Props) {
  const t = useTranslations("account");
  const { setSignInError } = useSession();
  const isLoaded = useScript(script);

  function open() {
    setSignInError(undefined);
    try {
      openWindow();
    } catch {
      // The script has not loaded, or a privacy extension has replaced it with an empty one.
      setSignInError(`${method}_token_invalid`);
    }
  }

  return (
    <button
      type="button"
      onClick={open}
      disabled={isLoaded === undefined} // If the script has failed, a click tells about it.
      className={`${secondaryButton} w-full max-w-[254px] text-sm`}
    >
      {logo}
      {t(method)}
    </button>
  );
}
