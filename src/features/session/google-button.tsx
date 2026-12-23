"use client";

import { useLocale } from "next-intl";
import { useEffect, useRef } from "react";
import { useTrack } from "@/features/analytics/track";
import { site } from "@/lib/site";
import { useScript } from "@/lib/use-script";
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
  const locale = useLocale();
  const track = useTrack();
  const { signIn } = useSession();
  const container = useRef<HTMLDivElement>(null);
  const isReady = useScript("https://accounts.google.com/gsi/client");

  useEffect(() => {
    if (!isReady || !container.current) return;
    const { id } = window.google!.accounts;
    id.initialize({
      client_id: site.googleClientId,
      callback: ({ credential }) =>
        signIn("google", credential).then(
          () => track("signed_in"),
          () => {}, // The reason is in signInError: Google keeps one callback for all buttons of the page.
        ),
    });
    id.renderButton(container.current, { theme: "outline", size: "large", width: 254, locale });
  }, [isReady, signIn, track, locale]);

  return <div ref={container} className="min-h-11" />;
}
