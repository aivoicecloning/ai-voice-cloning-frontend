"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/icons";
import { usePaywall } from "@/features/pricing/paywall-provider";
import { useSession } from "@/features/session/session";
import { FREE_LIMITS } from "@/lib/site";

const SLOT_ID = "token-badge";

/**
 * The place for the badge in the header. It is on every page, so that the element stays the same while the person moves
 * between pages. On narrow screens it is a line of its own, which is there before the badge is.
 */
export function TokenBadgeSlot({ isUsed }: { isUsed: boolean }) {
  return (
    <div
      id={SLOT_ID}
      className={`shrink-0 whitespace-nowrap max-md:order-last max-md:h-[3.125rem] max-md:w-full max-md:justify-end ${isUsed ? "flex" : "hidden"}`}
    />
  );
}

/** The header is rendered apart from the studio, so its element is known only after both are on the page. */
const subscribe = () => () => {};
const findSlot = () => document.getElementById(SLOT_ID);

type Props = {
  /** Missing until there is a voice to speak with. */
  cost: number | undefined;
};

/** What the recording costs and how many tokens there are. Stays in sight while the page is scrolled. */
export function TokenBadge({ cost }: Props) {
  const slot = useSyncExternalStore(subscribe, findSlot, () => null);
  const t = useTranslations("studio");
  const tPricing = useTranslations("pricing");
  const tAccount = useTranslations("account");
  const openPaywall = usePaywall();
  const { session, isSignedIn, isLoaded } = useSession();
  if (!slot || !isLoaded) return null;

  const tokens = session && isSignedIn ? session.balance : FREE_LIMITS.signUpTokens;
  const isEnough = (cost ?? 0) <= tokens;
  return createPortal(
    <p
      aria-live="polite"
      className="flex items-center gap-3 self-start rounded-full border border-line bg-surface/85 py-1 ps-4 pe-1 text-sm shadow-sm backdrop-blur-md"
    >
      <span className={`tabular-nums ${isEnough ? "text-muted" : "text-record"}`}>
        {cost === undefined ? t("chooseVoice") : t("cost", { tokens: cost })}
      </span>
      <button
        type="button"
        title={tAccount("buy")}
        onClick={() => openPaywall()}
        className={`flex items-center gap-1.5 rounded-full py-1.5 ps-2 pe-3 font-semibold tabular-nums transition-colors ${isEnough ? "bg-accent-soft text-accent hover:bg-accent hover:text-on-accent" : "bg-record text-on-record hover:bg-record/85"}`}
      >
        <Icon name="token" className="size-4" />
        {isSignedIn ? t("balance", { tokens }) : tPricing("freeTokens", { tokens })}
      </button>
    </p>,
    slot,
  );
}
