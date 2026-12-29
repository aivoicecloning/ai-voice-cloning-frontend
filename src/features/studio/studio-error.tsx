"use client";

import { useTranslations } from "next-intl";
import { usePaywall } from "@/features/pricing/paywall-provider";
import { failureCode } from "@/lib/failure";
import { useErrorText } from "@/lib/use-error-text";

export const isOutOfTokens = (error: unknown) => failureCode(error) === "insufficient_tokens";

const canBeBought = (error: unknown) =>
  isOutOfTokens(error) || ["paid_plan_required", "api_plan_required"].includes(failureCode(error) ?? "");

/** Says what went wrong, and where to buy what is missing. */
export function StudioError({ error, className }: { error: unknown; className: string }) {
  const t = useTranslations("account");
  const errorText = useErrorText();
  const openPaywall = usePaywall();
  return (
    <p role="alert" className={`text-record ${className}`}>
      {errorText(error)}{" "}
      {canBeBought(error) && (
        <button type="button" onClick={() => openPaywall()} className="underline">
          {t("buy")}
        </button>
      )}
    </p>
  );
}
