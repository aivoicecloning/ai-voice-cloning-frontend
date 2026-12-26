"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useEffectEvent, useState } from "react";
import { Icon } from "@/components/icons";
import { card, iconButton, primaryButton } from "@/components/styles";
import { useSession } from "@/features/session/session";
import { announceChange } from "@/lib/announce-change";
import { useBillingApi } from "@/lib/client-services";
import { watchOrder, waitForCheck, type PaymentResult } from "./watch-order";
import { usePaywall } from "./paywall-provider";

const PRAISE_FOR_MS = 10_000;

/** What the payment page and the gateway add to the address. */
const PARAMETERS = ["order", "payment", "invoiceId", "status"];

type State = "checking" | "test" | "paid" | "unpaid" | "late";

/** Reports about the payment on whatever page the person has come back to. */
export function PaymentReturn() {
  const parameters = useSearchParams();
  // The address is changed while the page is used, the order stays the same.
  const [order, setOrder] = useState(() => {
    const id = parameters.get("order");
    return id ? { id, isUnpaid: parameters.has("payment") } : undefined;
  });
  const close = useCallback(() => {
    forgetOrder();
    setOrder(undefined);
  }, []);

  return order && <PaymentStatus {...order} onClose={close} />;
}

function forgetOrder() {
  const url = new URL(window.location.href);
  for (const name of PARAMETERS) url.searchParams.delete(name);
  window.history.replaceState(null, "", url);
}

type Props = { id: string; isUnpaid: boolean; onClose: () => void };

function PaymentStatus({ id, isUnpaid, onClose }: Props) {
  const api = useBillingApi();
  const t = useTranslations("pricing");
  const tAccount = useTranslations("account");
  const tDialog = useTranslations("dialog");
  const openPaywall = usePaywall();
  const { refresh } = useSession();
  const [state, setState] = useState<State>("checking");
  const [tokens, setTokens] = useState(0);

  const show = useEffectEvent((result: PaymentResult) => {
    if (result.kind === "dismiss") return onClose();
    setState(result.kind);
    if (result.kind === "paid") {
      setTokens(result.tokens);
      void refresh().then(announceChange, () => {});
    }
    if (result.kind === "paid" || result.kind === "unpaid") forgetOrder();
  });
  const close = useEffectEvent(onClose);

  const isChecking = state === "checking";
  useEffect(() => {
    if (!isChecking) return;
    const controller = new AbortController();
    const { signal } = controller;
    void watchOrder(id, isUnpaid, signal, api.getOrder, waitForCheck).then(result => {
      if (!signal.aborted) show(result);
    });
    return () => controller.abort();
  }, [api, id, isUnpaid, isChecking]);

  useEffect(() => {
    if (state !== "paid") return;
    const timer = setTimeout(() => close(), PRAISE_FOR_MS);
    return () => clearTimeout(timer);
  }, [state]);

  const confirmTest = () => api.confirmTestPayment(id).then(() => setState("checking"), onClose);

  return (
    <div
      role="status"
      className={`${card} fixed inset-x-4 bottom-4 z-40 flex max-w-sm items-center max-sm:mx-auto gap-4 p-4 shadow-xl ${state === "paid" ? "border-accent!" : ""}`}
    >
      <span
        className={`flex size-11 shrink-0 items-center justify-center rounded-full ${state === "unpaid" ? "bg-record text-on-record" : state === "paid" ? "bg-accent text-on-accent" : "bg-accent-soft text-accent"}`}
      >
        <Icon
          name={state === "paid" ? "save" : state === "unpaid" ? "close" : "token"}
          className={`size-6 ${state === "checking" ? "animate-pulse" : ""}`}
        />
      </span>
      <div className="min-w-0 flex-1">
        {state === "paid" && <p className="text-lg font-semibold">{t("tokens", { tokens })}</p>}
        <p>{t(TEXTS[state])}</p>
        {state === "test" && (
          <button type="button" onClick={confirmTest} className={`${primaryButton} mt-3`}>
            {t("confirmTest")}
          </button>
        )}
        {state === "unpaid" && (
          <button
            type="button"
            onClick={() => {
              onClose();
              openPaywall();
            }}
            className={`${primaryButton} mt-3`}
          >
            {tAccount("buy")}
          </button>
        )}
      </div>
      <button type="button" onClick={onClose} aria-label={tDialog("close")} className={`${iconButton} shrink-0 self-start`}>
        <Icon name="close" />
      </button>
    </div>
  );
}

const TEXTS = {
  checking: "checking",
  test: "testOrder",
  paid: "paid",
  unpaid: "unpaid",
  late: "late",
} as const satisfies Record<State, string>;
