import { useLocale, useTranslations } from "next-intl";
import { isKnownToBrowsers } from "@/i18n/browser-support";
import type { TokenPackage } from "@/lib/api";

type PlanName = Parameters<ReturnType<typeof useTranslations<"pricing.packages">>>[0];

/** Describes what is sold in the language of the page. */
export function useOfferTexts() {
  const t = useTranslations("pricing");
  const tPlan = useTranslations("pricing.packages");
  const locale = useLocale();
  /** The locale for numbers. */
  const numbers = isKnownToBrowsers(locale) ? locale : "en";

  const describeName = (name: string) => (tPlan.has(name as PlanName) ? tPlan(name as PlanName) : name);
  const describeTokens = ({ tokens, months }: TokenPackage) => t(months > 0 ? "tokensPerMonth" : "tokens", { tokens });
  const formatPrice = (value: number, currency: string) =>
    new Intl.NumberFormat(numbers, {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      trailingZeroDisplay: "stripIfInteger",
      // Nobody counts kopecks. A twelfth of a year is rounded up, so that nobody is promised less than is paid.
    }).format(currency === "RUB" ? Math.ceil(value) : value);

  return { numbers, describeName, describeTokens, formatPrice };
}
