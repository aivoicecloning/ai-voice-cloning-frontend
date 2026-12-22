"use client";

import { useEffect } from "react";
import { useTrack } from "./track";

export function PageViews() {
  const track = useTrack();
  useEffect(() => track("page_view"), [track]);
  return null;
}
