"use client";

import { useEffect } from "react";
import { useConsent } from "@/features/consent/consent";
import { useTrack } from "./track";

export function PageViews() {
  const track = useTrack();
  const { isAllowed } = useConsent();
  // The page on which the person agrees is counted as well.
  useEffect(() => {
    if (isAllowed) track("page_view");
  }, [track, isAllowed]);
  return null;
}
