import { afterEach, expect, test, vi } from "vitest";
import { startGoogle, startTelegram } from "./login-adapters";

afterEach(() => { vi.unstubAllGlobals(); });

type Options = {
  callback(response: { access_token?: string; error?: string }): void;
  error_callback(error: { type: string }): void;
};

function openGoogle() {
  let options: Options | undefined;
  const requestAccessToken = vi.fn();
  vi.stubGlobal("window", { google: { accounts: { oauth2: {
    initTokenClient: (given: Options) => { options = given; return { requestAccessToken }; },
  } } } });
  const success = vi.fn();
  const fail = vi.fn();
  startGoogle("client", "en", success, fail);
  expect(requestAccessToken).toHaveBeenCalledOnce();
  return { options: options!, success, fail };
}

test("Google gives a token", () => {
  const { options, success, fail } = openGoogle();
  options.callback({ access_token: "token" });
  expect(success).toHaveBeenCalledWith({ accessToken: "token" });
  expect(fail).not.toHaveBeenCalled();
});

test("only real failures of Google are reported", () => {
  const { options, success, fail } = openGoogle();
  options.callback({ error: "access_denied" });
  options.error_callback({ type: "popup_closed" });
  expect(fail).not.toHaveBeenCalled();
  options.error_callback({ type: "popup_failed_to_open" });
  options.callback({ error: "server_error" });
  expect(fail.mock.calls).toEqual([["popup_blocked"], ["google_token_invalid"]]);
  expect(success).not.toHaveBeenCalled();
});

function openTelegram(opened: object | null, result?: { id_token?: string; error?: string }) {
  const open = vi.fn(() => opened);
  const page = {
    open,
    Telegram: { Login: { auth: (_: object, callback: (given: object) => void) => {
      page.open();
      if (result) callback(result);
    } } },
  };
  vi.stubGlobal("window", page);
  const success = vi.fn();
  const fail = vi.fn();
  startTelegram("1", "en", success, fail);
  // The page gets its own function back.
  expect(page.open).toBe(open);
  return { success, fail };
}

test("Telegram gives a token, and a closed window is not a failure", () => {
  expect(openTelegram({}, { id_token: "token" }).success).toHaveBeenCalledWith({ idToken: "token" });
  expect(openTelegram({}, { error: "popup_closed" }).fail).not.toHaveBeenCalled();
  expect(openTelegram({}, { error: "other" }).fail).toHaveBeenCalledWith("telegram_token_invalid");
});

test("a window of Telegram that the browser has blocked is reported", () => {
  expect(openTelegram(null).fail).toHaveBeenCalledWith("popup_blocked");
});
