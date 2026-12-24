"use client";

import { useLocale } from "next-intl";
import { Icon } from "@/components/icons";
import { site } from "@/lib/site";
import { useSession } from "./session";
import { SignInButton } from "./sign-in-button";
import { useSignIn } from "./use-sign-in";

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

/** Telegram does not tell that the browser has not let its window open. */
function isWindowBlocked(openWindow: () => void) {
  const open = window.open;
  let isBlocked = false;
  window.open = (...target) => {
    const opened = open.apply(window, target);
    isBlocked = !opened;
    return opened;
  };
  try {
    openWindow();
  } finally {
    window.open = open;
  }
  return isBlocked;
}

export function TelegramButton() {
  const locale = useLocale();
  const { setSignInError } = useSession();
  const signIn = useSignIn();

  function openWindow() {
    const { Login } = window.Telegram!;
    const isBlocked = isWindowBlocked(() =>
      Login.auth(
        { client_id: Number(site.telegramClientId), scope: ["profile"], lang: locale },
        ({ id_token, error }) => {
          if (id_token) signIn("telegram", { idToken: id_token });
          else if (error !== "popup_closed") setSignInError("telegram_token_invalid");
        },
      ),
    );
    if (isBlocked) setSignInError("popup_blocked");
  }

  return (
    <SignInButton
      method="telegram"
      script="https://oauth.telegram.org/js/telegram-login.js"
      logo={<Icon name="telegram" />}
      openWindow={openWindow}
    />
  );
}
