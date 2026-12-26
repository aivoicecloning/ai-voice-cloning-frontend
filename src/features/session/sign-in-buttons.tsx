"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { useConsent } from "@/features/consent/consent";
import { PersonalDataCheckbox } from "@/features/consent/personal-data";
import { site } from "@/lib/site";
import { useErrorText } from "@/lib/use-error-text";
import { startGoogle, startTelegram } from "./login-adapters";
import { GoogleButton } from "./google-button";
import { useSession } from "./session";
import { TelegramButton } from "./telegram-button";

export function SignInButtons() {
  const t = useTranslations("account");
  const errorText = useErrorText();
  const { signInError } = useSession();
  const { isRussia } = useConsent();
  const [hasAgreed, setHasAgreed] = useState(false);

  if (!site.googleClientId && !site.telegramClientId)
    return <p className="text-sm text-muted">{t("signInUnavailable")}</p>;

  return (
    <>
      <PersonalDataCheckbox checked={hasAgreed} onChange={setHasAgreed} />
      <fieldset disabled={isRussia && !hasAgreed} className="contents">
        {site.googleClientId && <GoogleButton start={startGoogle} />}
        {site.telegramClientId && <TelegramButton start={startTelegram} />}
      </fieldset>
      {signInError !== undefined && (
        <p role="alert" className="text-sm text-record">
          {errorText(signInError)}
        </p>
      )}
    </>
  );
}
