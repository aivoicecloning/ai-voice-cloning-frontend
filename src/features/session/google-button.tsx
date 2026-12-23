"use client";

import { useLocale } from "next-intl";
import { useEffect, useRef } from "react";
import { useGoogle } from "./use-google";

export function GoogleButton() {
  const locale = useLocale();
  const container = useRef<HTMLDivElement>(null);
  const google = useGoogle();

  useEffect(() => {
    if (container.current) google?.renderButton(container.current, { theme: "outline", size: "large", width: 254, locale });
  }, [google, locale]);

  return <div ref={container} className="min-h-11" />;
}
