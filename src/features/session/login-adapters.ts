import type { SignInToken } from "@/lib/models";

export type StartLogin = (
  clientId: string, locale: string, success: (token: SignInToken) => void, fail: (code: string) => void,
) => void;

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

export const startTelegram: StartLogin = (clientId, locale, success, fail) => {
  const { Login } = window.Telegram!;
  const isBlocked = isWindowBlocked(() =>
    Login.auth(
      { client_id: Number(clientId), scope: ["profile"], lang: locale },
      ({ id_token, error }) => {
        if (id_token) success({ idToken: id_token });
        else if (error !== "popup_closed") fail("telegram_token_invalid");
      },
    ),
  );
  if (isBlocked) fail("popup_blocked");
};

const googleLogin = (prompt: "select_account" | ""): StartLogin => (clientId, _locale, success, fail) => {
  const client = window.google!.accounts.oauth2.initTokenClient({
    client_id: clientId,
    scope: "openid email profile",
    prompt,
    callback: ({ access_token, error }) => {
      if (access_token) success({ accessToken: access_token });
      else if (error !== "access_denied") fail("google_token_invalid");
    },
    error_callback: ({ type }) => {
      if (type === "popup_failed_to_open") fail("popup_blocked");
      else if (type !== "popup_closed") fail("google_token_invalid");
    },
  });
  client.requestAccessToken();
};

/** Always lets the person choose an account. */
export const startGoogle = googleLogin("select_account");

/** The shortest way: the window closes by itself when Google knows the person and has asked them before. */
export const continueWithGoogle = googleLogin("");
