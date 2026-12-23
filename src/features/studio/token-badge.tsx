import { useTranslations } from "next-intl";
import { Icon } from "@/components/icons";
import { useSession } from "@/features/session/session";
import { FREE_LIMITS } from "@/lib/site";

type Props = {
  /** Missing until there is a voice to speak with. */
  cost: number | undefined;
};

/** What the recording costs and how many tokens there are. Stays in sight while the page is scrolled. */
export function TokenBadge({ cost }: Props) {
  const t = useTranslations("studio");
  const tPricing = useTranslations("pricing");
  const { session, isSignedIn, isLoaded } = useSession();
  const tokens = session && isSignedIn ? session.balance : FREE_LIMITS.signUpTokens;
  const isEnough = (cost ?? 0) <= tokens;

  return (
    // Lets clicks through to what it covers.
    <div className="pointer-events-none sticky top-18 z-10 flex min-h-10 justify-end">
      {isLoaded && (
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
      )}
    </div>
  );
}
