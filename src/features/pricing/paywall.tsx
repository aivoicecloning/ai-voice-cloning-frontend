"use client";

import { useQuery } from "@tanstack/react-query";
import { useLocale, useTranslations, type Locale } from "next-intl";
import { useEffect, useEffectEvent, useRef, useState, type FormEvent } from "react";
import { Dialog } from "@/components/dialog";
import { field, primaryButton } from "@/components/styles";
import { useTrack } from "@/features/analytics/track";
import { useConsent } from "@/features/consent/consent";
import { PersonalDataCheckbox } from "@/features/consent/personal-data";
import { useSession } from "@/features/session/session";
import { SignInButtons } from "@/features/session/sign-in-buttons";
import { getPathname } from "@/i18n/navigation";
import { useBillingApi } from "@/lib/client-services";
import { failureCode } from "@/lib/failure";
import { LEGAL_VERSION } from "@/lib/legal";
import { useDataQueries } from "@/lib/client-services";
import { forgetUnfinished, keepUnfinished } from "@/lib/unfinished";
import { useErrorText } from "@/lib/use-error-text";
import { PlanPicker } from "./plan-picker";
import { isSubscription, suggestCurrency, type Choice } from "./plans";
import { PreparingPayment } from "./preparing-payment";

type Props = {
  /** Chosen before the window was opened. The prices have been seen, so they are not shown again. */
  choice?: Choice;
  onClose: () => void;
};

/** With another address the payment will go through. */
const isAboutEmail = (error: unknown) =>
  ["email_invalid", "email_refused"].includes(failureCode(error));

/** What stands next to the ticked box, without the links. */
const readAgreement = (t: ReturnType<typeof useTranslations<"pricing">>) =>
  t.markup("agreement", { terms: (text) => text, refund: (text) => text });

/** The page the person is on if speech is made there, otherwise the web app. */
function getReturnPath(locale: Locale) {
  const { pathname, search } = window.location;
  const app = getPathname({ href: "/app", locale });
  if (pathname === getPathname({ href: "/", locale })) return pathname;
  const project = new URLSearchParams(search).get("project");
  return pathname === app && project ? `${app}?project=${encodeURIComponent(project)}` : app;
}

/** A package is chosen, the person signs in if needed, and the page where the card is entered opens by itself. */
export function Paywall({ choice, onClose }: Props) {
  const { packagesQuery } = useDataQueries();
  const api = useBillingApi();
  const t = useTranslations("pricing");
  const tAccount = useTranslations("account");
  const locale = useLocale();
  const errorText = useErrorText();
  const track = useTrack();
  const { country } = useConsent();
  const { session, isSignedIn, isLoaded, setSignInError, refresh } = useSession();
  const { data: packages, isError: isUnavailable } = useQuery({ ...packagesQuery, enabled: !choice });
  const [chosen, setChosen] = useState(choice);
  /** Stays when paying has failed, so that nothing is chosen or typed again. */
  const [last, setLast] = useState(choice);
  const [isSending, setIsSending] = useState(false);
  const [isEmailAsked, setIsEmailAsked] = useState(false);
  const [error, setError] = useState<unknown>();
  /** Counts the orders and the cancellations. The answer to anything but the last order is of no interest any more. */
  const attempt = useRef(0);
  /** The page of the card is being loaded, this one is shown until then. */
  const isLeaving = useRef(false);

  // Telegram does not give an email address, and the receipt needs one. The payment system may refuse the one there is.
  const hasEmail = !!session?.email && !isEmailAsked;
  const isReady = chosen !== undefined && isSignedIn && hasEmail;

  const inFlight = useRef(false);
  useEffect(() => () => { attempt.current++; inFlight.current = false; }, []);

  async function pay(email?: string) {
    if (!chosen || inFlight.current) return;
    inFlight.current = true;
    const number = ++attempt.current;
    const isCancelled = () => number !== attempt.current;
    try {
      const { url } = await api.createOrder({
        ...chosen, returnPath: getReturnPath(locale), email, locale, termsVersion: LEGAL_VERSION, agreement: readAgreement(t),
      });
      if (isCancelled()) return;
      track("package_ordered");
      keepUnfinished();
      isLeaving.current = true;
      window.location.assign(url);
    } catch (reason) {
      if (isCancelled()) return;
      inFlight.current = false;
      setError(reason);
      setIsSending(false);
      if (isAboutEmail(reason)) setIsEmailAsked(true);
      else setChosen(undefined);
    }
  }

  /** Leads back to where "Buy" was clicked. */
  function cancel() {
    inFlight.current = false;
    attempt.current++;
    if (isLeaving.current) {
      isLeaving.current = false;
      window.stop();
      forgetUnfinished();
    }
    if (isSending) setIsSending(false);
    else if (choice) onClose();
    else setChosen(undefined);
  }

  const proceed = useEffectEvent(() => void pay());
  useEffect(() => {
    if (!isReady) return;
    // Let a discarded effect detach before any non-idempotent request is sent.
    let active = true;
    queueMicrotask(() => { if (active) proceed(); });
    return () => { active = false; };
  }, [isReady]);

  const startAnew = useEffectEvent(() => {
    inFlight.current = false;
    attempt.current++;
    isLeaving.current = false;
    forgetUnfinished();
    if (choice) onClose();
    setChosen(undefined);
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

  function choose(next: Choice) {
    setError(undefined);
    setSignInError(undefined);
    setChosen(next);
    setLast(next);
  }

  function submitEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSending(true);
    setError(undefined);
    void pay(String(new FormData(event.currentTarget).get("email")).trim());
  }

  const action = t(last && isSubscription(last.packageId) ? "subscribe" : "buy");
  const preparing = <PreparingPayment onCancel={cancel} />;

  const alert = error !== undefined && (
    <p role="alert" className="mt-4 text-record">
      {errorText(error)}
    </p>
  );

  if (chosen !== undefined && isLoaded && !isSignedIn) {
    return (
      <Dialog key="sign-in" title={t("signInFirst")} onClose={onClose} className="w-[min(26rem,calc(100vw-2rem))]">
        <div className="mt-6 grid justify-items-center gap-3">
          <SignInButtons />
        </div>
      </Dialog>
    );
  }

  if (chosen !== undefined && isSignedIn && !hasEmail) {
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
            <PersonalDataCheckbox />
            <button type="submit" disabled={isSending} className={primaryButton}>
              {action}
            </button>
          </form>
          {alert}
        </Dialog>
        {isSending && preparing}
      </>
    );
  }

  if (choice) {
    if (chosen !== undefined) return preparing;
    return (
      <Dialog key="failed" title={tAccount("buy")} onClose={onClose} className="w-[min(26rem,calc(100vw-2rem))]">
        {alert}
        <form action={(form) => choose({ ...choice, promoCode: String(form.get("promo") ?? "").trim() || undefined })}>
          {last?.promoCode && (
            <label className="mt-5 grid gap-1.5 text-[15px]">
              {t("promo")}
              <input name="promo" defaultValue={last.promoCode} maxLength={36} autoComplete="off" dir="ltr" className={field} />
            </label>
          )}
          <button type="submit" className={`${primaryButton} mt-6 w-full`}>
            {action}
          </button>
        </form>
      </Dialog>
    );
  }

  return (
    <>
      <Dialog key="packages" title={tAccount("buy")} onClose={onClose} className="w-[min(50rem,calc(100vw-2rem))]">
        {alert}
        {isUnavailable && !packages ? (
          <p role="alert" className="mt-6 text-record">
            {t("loadFailed")}
          </p>
        ) : (
          <div className="mt-6">
            {packages ? (
              <PlanPicker packages={packages} suggestedCurrency={suggestCurrency(locale, country)} initial={last} onBuy={choose} />
            ) : (
              <div className="h-96 animate-pulse rounded-2xl bg-accent-soft" />
            )}
          </div>
        )}
      </Dialog>
      {chosen !== undefined && preparing}
    </>
  );
}
