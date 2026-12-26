"use client";

import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useEffectEvent, useState } from "react";
import { Icon } from "@/components/icons";
import { card, iconButton, primaryButton } from "@/components/styles";
import { useSession } from "@/features/session/session";
import { announceChange } from "@/lib/announce-change";
import { useBillingApi } from "@/lib/client-services";
import { failureCode } from "@/lib/failure";
import type { Order } from "@/lib/models";
import { usePaywall } from "./paywall-provider";

const CHECK_EVERY_MS = 2000;
const CHECKS = 30;
/** The address says that nothing was paid. It is not proof, so the order is still checked. */
const CHECKS_WHEN_UNPAID = 2;
const PRAISE_FOR_MS = 10_000;

/** What the payment page and the gateway add to the address. */
const PARAMETERS = ["order", "payment", "invoiceId", "status"];

type State = "checking" | "test" | "paid" | "unpaid" | "late";

const pause = () => new Promise((resolve) => setTimeout(resolve, CHECK_EVERY_MS));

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

  const show = useEffectEvent((next: State, order?: Order) => {
    setState(next);
    if (next === "paid") {
      setTokens(order!.tokens);
      void refresh().then(announceChange, () => {});
    }
    // Until it is known what has happened, reloading the page checks again.
    if (next === "paid" || next === "unpaid") forgetOrder();
  });
  const close = useEffectEvent(onClose);

  const isChecking = state === "checking";
  useEffect(() => {
    if (!isChecking) return;
    let isLeft = false;

    async function check() {
      const checks = isUnpaid ? CHECKS_WHEN_UNPAID : CHECKS;
      for (let number = 0; number < checks; number++) {
        if (number > 0) await pause();
        if (isLeft) return;
        let order: Order;
        try {
          order = await api.getOrder(id);
        } catch (reason) {
          // The order of another person, or a made-up one.
          if (["not_found", "sign_in_required"].includes(failureCode(reason))) {
            if (!isLeft) close();
            return;
          }
          continue;
        }
        if (isLeft) return;
        if (order.state === "paid") return show("paid", order);
        if (order.state === "refused") return show("unpaid");
        if (order.isTest) return show("test");
      }
      if (!isLeft) show(isUnpaid ? "unpaid" : "late");
    }

    void check();
    return () => {
      isLeft = true;
    };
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
