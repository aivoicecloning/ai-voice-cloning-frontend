"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { openConsent, saveChoice, useConsent } from "./consent";

/** The part of the footer about cookies. Visitors from the USA can object with one click. */
export function ConsentLinks({ className }: { className: string }) {
  const t = useTranslations("nav");
  const tConsent = useTranslations("consent");
  const { isUsa, isAllowed } = useConsent();
  const [hasObjected, setHasObjected] = useState(false);

  return (
    <>
      <li>
        <button type="button" onClick={openConsent} className={`${className} text-start`}>
          {t("cookies")}
        </button>
      </li>
      {isUsa && (
        <li>
          <button
            type="button"
            onClick={() => {
              saveChoice(false);
              setHasObjected(true);
            }}
            className={`${className} max-w-60 text-start`}
          >
            {t("optOut")}
          </button>
          <p role="status" className="max-w-60 text-sm">
            {hasObjected && !isAllowed && tConsent("optedOut")}
          </p>
        </li>
      )}
    </>
  );
}
