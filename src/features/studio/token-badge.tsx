"use client";

import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/icons";
import { useSession } from "@/features/session/session";
import { FREE_LIMITS } from "@/lib/site";

type Props = {
  /** Missing until there is a voice to speak with. */
  cost: number | undefined;
  /** Needs a TokenBadgeSlot on the page. Otherwise the badge stands where it is rendered. */
  isInHeader: boolean;
};

const SLOT_ID = "token-badge";

/** The place in the header of the web app. On narrow screens it is a line of its own. */
export function TokenBadgeSlot() {
  return <div id={SLOT_ID} className="flex shrink-0 whitespace-nowrap empty:hidden max-md:order-last max-md:w-full max-md:justify-end max-md:pb-2" />;
}

/** The header is rendered apart from the studio, so its element is known only after both are on the page. */
const subscribe = () => () => {};
const findSlot = () => document.getElementById(SLOT_ID);

/** What the recording costs and how many tokens there are. Stays in sight while the page is scrolled. */
export function TokenBadge({ cost, isInHeader }: Props) {
  const slot = useSyncExternalStore(subscribe, findSlot, () => null);
  const t = useTranslations("studio");
  const tPricing = useTranslations("pricing");
  const { session, isSignedIn, isLoaded } = useSession();
  const tokens = session && isSignedIn ? session.balance : FREE_LIMITS.signUpTokens;
  const isEnough = (cost ?? 0) <= tokens;

  const badge = isLoaded && (
    <p
      aria-live="polite"
      className="flex items-center gap-3 rounded-full border border-line bg-surface/85 py-1 ps-4 pe-1 text-sm shadow-sm backdrop-blur-md"
    >
      <span className={`tabular-nums ${isEnough ? "text-muted" : "text-record"}`}>
        {cost === undefined ? t("chooseVoice") : t("cost", { tokens: cost })}
      </span>
      <span
        className={`flex items-center gap-1.5 rounded-full py-1.5 ps-2 pe-3 font-semibold tabular-nums ${isEnough ? "bg-accent-soft text-accent" : "bg-record text-on-record"}`}
      >
        <Icon name="token" className="size-4" />
        {isSignedIn ? t("balance", { tokens }) : tPricing("freeTokens", { tokens })}
      </span>
    </p>
  );
  if (isInHeader) return slot && createPortal(badge, slot);

  return (
    // Lets clicks through to what it covers.
    <div className="pointer-events-none sticky top-18 z-10 flex min-h-10 justify-end">{badge}</div>
  );
}
