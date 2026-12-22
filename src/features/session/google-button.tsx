"use client";

import { useLocale, useTranslations } from "next-intl";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { useTrack } from "@/features/analytics/track";
import { site } from "@/lib/site";
import { useErrorText } from "@/lib/use-error-text";
import { useSession } from "./session";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize(options: { client_id: string; callback: (response: { credential: string }) => void }): void;
          renderButton(parent: HTMLElement, options: Record<string, string | number>): void;
        };
      };
    };
  }
}

export function GoogleButton() {
  const t = useTranslations("account");
  const locale = useLocale();
  const errorText = useErrorText();
  const track = useTrack();
  const { signIn, signInError } = useSession();
  const container = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!isReady || !container.current) return;
    const { id } = window.google!.accounts;
    id.initialize({
      client_id: site.googleClientId,
      callback: ({ credential }) =>
        signIn(credential).then(
          () => track("signed_in"),
          () => {}, // The reason is in signInError: Google keeps one callback for all buttons of the page.
        ),
    });
    id.renderButton(container.current, { theme: "outline", size: "large", width: 254, locale });
  }, [isReady, signIn, track, locale]);

  if (!site.googleClientId) return <p className="text-sm text-muted">{t("signInUnavailable")}</p>;

  return (
    <>
      <Script src="https://accounts.google.com/gsi/client" onReady={() => setIsReady(true)} />
      <div ref={container} className="min-h-11" />
      {signInError !== undefined && (
        <p role="alert" className="text-sm text-record">
          {errorText(signInError)}
        </p>
      )}
    </>
  );
}
