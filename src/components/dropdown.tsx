"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { iconButton } from "./styles";

type Props = { label: string; trigger: ReactNode; className?: string; children: ReactNode };

/** Closes on a click outside, on a followed link and on Escape. */
export function Dropdown({ label, trigger, className = "", children }: Props) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const details = ref.current!;
    function onClick({ target }: MouseEvent) {
      const isInside = target instanceof Element && details.contains(target);
      if (!isInside || target.closest("a")) details.open = false;
    }
    function onKeyDown({ key }: KeyboardEvent) {
      if (key === "Escape") details.open = false;
    }
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <details ref={ref} className={`relative ${className}`}>
      <summary aria-label={label} title={label} className={`${iconButton} [&::-webkit-details-marker]:hidden`}>
        {trigger}
      </summary>
      <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-line bg-surface p-4 shadow-lg">
        {children}
      </div>
    </details>
  );
}
