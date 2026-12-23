"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ApiError } from "@/lib/api";
import { useErrorText } from "@/lib/use-error-text";

/** Says what went wrong, and where to buy tokens when they have run out. */
export function StudioError({ error, className }: { error: unknown; className: string }) {
  const t = useTranslations("account");
  const errorText = useErrorText();
  return (
    <p role="alert" className={`text-record ${className}`}>
      {errorText(error)}{" "}
      {error instanceof ApiError && error.code === "insufficient_tokens" && (
        <Link href="/pricing" className="underline">
          {t("buy")}
        </Link>
      )}
    </p>
  );
}
