"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { iconButton } from "./styles";

type Props = {
  label: string;
  trigger: ReactNode;
  className?: string;
  triggerClassName?: string;
  panelClassName?: string;
  children: ReactNode;
};

/**
 * Closes on a click outside, on Escape, on a followed link and on elements marked with data-closes. Something inside can
 * keep Escape for itself.
 */
export function Dropdown({
  label,
  trigger,
  className = "",
  triggerClassName = iconButton,
  panelClassName = "end-0 w-72 p-4",
  children,
}: Props) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const details = ref.current!;
    function onClick({ target }: MouseEvent) {
      const isInside = target instanceof Element && details.contains(target);
      if (!isInside || target.closest("a, [data-closes]")) details.open = false;
    }
    function onKeyDown({ key, defaultPrevented }: KeyboardEvent) {
      if (key === "Escape" && !defaultPrevented) details.open = false;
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
      <summary aria-label={label} title={label} className={`${triggerClassName} [&::-webkit-details-marker]:hidden`}>
        {trigger}
      </summary>
      <div className={`absolute mt-2 rounded-2xl border border-line bg-surface shadow-lg ${panelClassName}`}>
        {children}
      </div>
    </details>
  );
}
