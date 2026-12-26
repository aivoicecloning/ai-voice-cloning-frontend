import { useTranslations } from "next-intl";
import { useCallback } from "react";
import { failureCode } from "./failure";

type ErrorCode = Parameters<ReturnType<typeof useTranslations<"errors">>>[0];

export function useErrorText() {
  const t = useTranslations("errors");
  return useCallback(
    (error: unknown) => {
      const code = (failureCode(error)) as ErrorCode;
      return t(typeof code === "string" && t.has(code) ? code : "unknown");
    },
    [t],
  );
}
