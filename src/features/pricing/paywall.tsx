"use client";

import { useLocale, useTranslations, type Locale } from "next-intl";
import { useEffect, useEffectEvent, useRef, useState, type FormEvent } from "react";
import { Dialog } from "@/components/dialog";
import { card, field, primaryButton } from "@/components/styles";
import { useTrack } from "@/features/analytics/track";
import { useSession } from "@/features/session/session";
import { SignInButtons } from "@/features/session/sign-in-buttons";
import { getPathname } from "@/i18n/navigation";
import { api, ApiError } from "@/lib/api";
import { forgetUnfinished, keepUnfinished } from "@/lib/unfinished";
import { useErrorText } from "@/lib/use-error-text";
import { useLoad } from "@/lib/use-load";
import { findBestValue, PackageCard, usePackageTexts } from "./package-card";
import { PreparingPayment } from "./preparing-payment";

type Props = {
  /** Chosen before the window was opened. The prices have been seen, so they are not shown again. */
  packageId?: string;
  onClose: () => void;
};

/** With another address the payment will go through. */
const isAboutEmail = (error: unknown) =>
  error instanceof ApiError && ["email_invalid", "email_refused"].includes(error.code);

/** The page the person is on if speech is made there, otherwise the web app. */
function getReturnPath(locale: Locale) {
  const { pathname, search } = window.location;
  const app = getPathname({ href: "/app", locale });
  if (pathname === getPathname({ href: "/", locale })) return pathname;
  const project = new URLSearchParams(search).get("project");
  return pathname === app && project ? `${app}?project=${encodeURIComponent(project)}` : app;
}

/** A package is chosen, the person signs in if needed, and the page where the card is entered opens by itself. */
export function Paywall({ packageId, onClose }: Props) {
  const t = useTranslations("pricing");
  const tAccount = useTranslations("account");
  const locale = useLocale();
  const errorText = useErrorText();
  const describe = usePackageTexts();
  const track = useTrack();
  const { session, isSignedIn, isLoaded, setSignInError, refresh } = useSession();
  const { data: packages, error: loadError } = useLoad(api.getPackages);
  const [chosenId, setChosenId] = useState(packageId);
  const [isSending, setIsSending] = useState(false);
  const [isEmailAsked, setIsEmailAsked] = useState(false);
  const [error, setError] = useState<unknown>();
  /** Counts the orders and the cancellations. The answer to anything but the last order is of no interest any more. */
  const attempt = useRef(0);
  /** The page of the card is being loaded, this one is shown until then. */
  const isLeaving = useRef(false);

  // Telegram does not give an email address, and the receipt needs one. The payment system may refuse the one there is.
  const hasEmail = !!session?.email && !isEmailAsked;
  const isReady = chosenId !== undefined && isSignedIn && hasEmail;

  async function pay(email?: string) {
    const number = ++attempt.current;
    const isCancelled = () => number !== attempt.current;
    try {
      const { url } = await api.createOrder({ packageId: chosenId!, returnPath: getReturnPath(locale), email, locale });
      if (isCancelled()) return;
      track("package_ordered");
      keepUnfinished();
      isLeaving.current = true;
      window.location.assign(url);
    } catch (reason) {
      if (isCancelled()) return;
      setError(reason);
      setIsSending(false);
      if (isAboutEmail(reason)) setIsEmailAsked(true);
      else setChosenId(undefined);
    }
  }

  /** Leads back to where "Buy" was clicked. */
  function cancel() {
    attempt.current++;
    if (isLeaving.current) {
      isLeaving.current = false;
      window.stop();
      forgetUnfinished();
    }
    if (isSending) setIsSending(false);
    else if (packageId) onClose();
    else setChosenId(undefined);
  }

  const proceed = useEffectEvent(() => void pay());
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state changes only when the order has failed
    if (isReady) proceed();
  }, [isReady]);

  const startAnew = useEffectEvent(() => {
    isLeaving.current = false;
    forgetUnfinished();
    if (packageId) onClose();
    setChosenId(undefined);
    setIsSending(false);
    void refresh().catch(() => {});
  });
  useEffect(() => {
    /** The browser may bring the page back exactly as it was left. */
    const onShow = ({ persisted }: PageTransitionEvent) => {
      if (persisted) startAnew();
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  function choose(id: string) {
    setError(undefined);
    setSignInError(undefined);
    setChosenId(id);
  }

  function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSending(true);
    setError(undefined);
    void pay(String(new FormData(event.currentTarget).get("email")).trim());
  }

  const chosen = packages?.find(({ id }) => id === chosenId);
  const texts = chosen && describe(chosen);
  const preparing = (
    <PreparingPayment purchase={texts && `${texts.name} · ${texts.tokens} · ${texts.price}`} onCancel={cancel} />
  );

  const alert = error !== undefined && (
    <p role="alert" className="mt-4 text-record">
      {errorText(error)}
    </p>
  );

  if (chosenId !== undefined && isLoaded && !isSignedIn) {
    return (
      <Dialog key="sign-in" title={t("signInFirst")} onClose={onClose} className="w-[min(26rem,calc(100vw-2rem))]">
        <div className="mt-6 grid justify-items-center gap-3">
          <SignInButtons />
        </div>
      </Dialog>
    );
  }

  if (chosenId !== undefined && isSignedIn && !hasEmail) {
    return (
      <>
        <Dialog key="email" title={tAccount("buy")} onClose={onClose} className="w-[min(26rem,calc(100vw-2rem))]">
          <form onSubmit={submitEmail} className="mt-5 grid gap-5">
            <label className="grid gap-1.5 text-[15px]">
              {t("email")}
              <input
                name="email"
                type="email"
                defaultValue={session?.email ?? undefined}
                autoComplete="email"
                required
                maxLength={254}
                autoFocus
                dir="ltr"
                className={field}
              />
            </label>
            <button type="submit" disabled={isSending} className={primaryButton}>
              {t("buy")}
            </button>
          </form>
          {alert}
        </Dialog>
        {isSending && preparing}
      </>
    );
  }

  if (packageId) {
    if (chosenId !== undefined) return preparing;
    return (
      <Dialog key="failed" title={tAccount("buy")} onClose={onClose} className="w-[min(26rem,calc(100vw-2rem))]">
        {alert}
        <button type="button" onClick={() => choose(packageId)} className={`${primaryButton} mt-6 w-full`}>
          {t("buy")}
        </button>
      </Dialog>
    );
  }

  const bestValue = packages && findBestValue(packages);
  return (
    <>
      <Dialog key="packages" title={tAccount("buy")} onClose={onClose} className="w-[min(50rem,calc(100vw-2rem))]">
        <p className="mt-2 text-muted">{t("once")}</p>
        {alert}
        {loadError !== undefined && !packages ? (
          <p role="alert" className="mt-6 text-record">
            {t("loadFailed")}
          </p>
        ) : (
          <ul className="mt-7 grid gap-5 sm:grid-cols-3 sm:gap-4">
            {packages?.map((offer) => (
              <PackageCard
                key={offer.id}
                offer={offer}
                isBestValue={offer.id === bestValue}
                isCompact
                onBuy={() => choose(offer.id)}
              />
            )) ?? [1, 2, 3].map((number) => <li key={number} className={`${card} h-30 animate-pulse sm:h-64`} />)}
          </ul>
        )}
      </Dialog>
      {chosenId !== undefined && preparing}
    </>
  );
}
