import { useLocale, useTranslations } from "next-intl";
import { card, primaryButton, secondaryButton } from "@/components/styles";
import { isKnownToBrowsers } from "@/i18n/browser-support";
import type { TokenPackage } from "@/lib/api";

type PackageName = Parameters<ReturnType<typeof useTranslations<"pricing.packages">>>[0];

type Props = {
  offer: TokenPackage;
  isBestValue: boolean;
  /** Takes one line on narrow screens, so that all packages fit into a window. */
  isCompact?: boolean;
  isBusy?: boolean;
  isDisabled?: boolean;
  onBuy: () => void;
};

/** The one with the cheapest tokens. */
export const findBestValue = (packages: TokenPackage[]) =>
  packages.toSorted((a, b) => a.price / a.tokens - b.price / b.tokens)[0]?.id;

export function PackageCard({ offer, isBestValue, isCompact, isBusy, isDisabled, onBuy }: Props) {
  const { id, tokens, price, currency } = offer;
  const t = useTranslations("pricing");
  const tPackage = useTranslations("pricing.packages");
  const locale = useLocale();
  const Name = isCompact ? "h3" : "h2";
  const name = tPackage.has(id as PackageName) ? tPackage(id as PackageName) : id;

  const format = (value: number) =>
    new Intl.NumberFormat(isKnownToBrowsers(locale) ? locale : "en", {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 3,
    }).format(value);

  return (
    <li
      className={`${card} relative flex flex-col ${isBestValue ? "border-accent!" : ""} ${isCompact ? "p-4 max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:items-center max-sm:gap-x-4 sm:p-5" : "p-6"}`}
    >
      {isBestValue && (
        <span className="absolute -top-3 start-4 rounded-full bg-accent px-3 py-0.5 text-sm font-medium text-on-accent">
          {t("bestValue")}
        </span>
      )}
      <Name className="text-lg font-medium">{name}</Name>
      <p
        className={`font-semibold tabular-nums ${isCompact ? "text-2xl max-sm:text-end sm:mt-2 sm:text-4xl" : "mt-3 text-4xl"}`}
      >
        {format(price)}
      </p>
      <div className={isCompact ? "max-sm:text-sm sm:mt-3 sm:mb-5" : "mt-3 mb-6"}>
        <p>{t("tokens", { tokens })}</p>
        <p className="mt-1 text-muted">{t("perThousand", { price: format((price / tokens) * 1000) })}</p>
      </div>
      {/* React remembers a form sent before the scripts have loaded and opens the window as soon as it can. */}
      <form action={onBuy} className="mt-auto grid">
        <button
          type="submit"
          disabled={isDisabled}
          aria-busy={isBusy}
          className={`${isBestValue ? primaryButton : secondaryButton} aria-busy:cursor-progress aria-busy:opacity-100 ${isBusy ? "animate-pulse" : ""}`}
        >
          {t("buy")}
          <span className="sr-only">: {name}</span>
        </button>
      </form>
    </li>
  );
}
