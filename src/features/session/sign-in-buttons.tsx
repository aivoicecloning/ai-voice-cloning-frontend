"use client";

import { useTranslations } from "next-intl";
import { site } from "@/lib/site";
import { useErrorText } from "@/lib/use-error-text";
import { GoogleButton } from "./google-button";
import { useSession } from "./session";
import { TelegramButton } from "./telegram-button";

export function SignInButtons() {
  const t = useTranslations("account");
  const errorText = useErrorText();
  const { signInError } = useSession();

  if (!site.googleClientId && !site.telegramClientId)
    return <p className="text-sm text-muted">{t("signInUnavailable")}</p>;

  return (
    <>
      {site.googleClientId && <GoogleButton />}
      {site.telegramClientId && <TelegramButton />}
      {signInError !== undefined && (
        <p role="alert" className="text-sm text-record">
          {errorText(signInError)}
        </p>
      )}
    </>
  );
}
