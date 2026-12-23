"use client";

import { useLocale, useTranslations } from "next-intl";
import { Icon } from "@/components/icons";
import { secondaryButton } from "@/components/styles";
import { useTrack } from "@/features/analytics/track";
import { site } from "@/lib/site";
import { useScript } from "@/lib/use-script";
import { useSession } from "./session";

declare global {
  interface Window {
    Telegram?: {
      Login: {
        auth(
          options: { client_id: number; scope: string[]; lang: string },
          callback: (result: { id_token?: string; error?: string }) => void,
        ): void;
      };
    };
  }
}

export function TelegramButton() {
  const t = useTranslations("account");
  const locale = useLocale();
  const track = useTrack();
  const { signIn, setSignInError } = useSession();
  const isLoaded = useScript("https://oauth.telegram.org/js/telegram-login.js");

  function open() {
    setSignInError(undefined);
    if (!window.Telegram?.Login) {
      setSignInError("telegram_token_invalid");
      return;
    }
    window.Telegram.Login.auth(
      { client_id: Number(site.telegramClientId), scope: ["profile"], lang: locale },
      ({ id_token, error }) => {
        if (id_token)
          signIn("telegram", id_token).then(
            () => track("signed_in"),
            () => {}, // The reason is in signInError.
          );
        else if (error !== "popup_closed") setSignInError("telegram_token_invalid");
      },
    );
  }

  return (
    <button
      type="button"
      onClick={open}
      disabled={isLoaded === undefined} // If the script has failed, a click tells about it.
      className={`${secondaryButton} w-full max-w-[254px] text-sm`}
    >
      <Icon name="telegram" />
      {t("telegram")}
    </button>
  );
}
