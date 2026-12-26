import { useLocale, useTranslations } from "next-intl";
import { usePlanName } from "@/lib/use-plan-name";
import { isKnownToBrowsers } from "@/i18n/browser-support";
import type { TokenPackage } from "@/lib/models";

/** Describes what is sold in the language of the page. */
export function useOfferTexts() {
  const t = useTranslations("pricing");
  const describeName = usePlanName();
  const locale = useLocale();
  /** The locale for numbers. */
  const numbers = isKnownToBrowsers(locale) ? locale : "en";

  const describeTokens = ({ tokens, months }: TokenPackage) => t(months > 0 ? "tokensPerMonth" : "tokens", { tokens });
  const formatPrice = (value: number, currency: string) =>
    new Intl.NumberFormat(numbers, {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      trailingZeroDisplay: "stripIfInteger",
    }).format(value);

  return { numbers, describeName, describeTokens, formatPrice };
}
