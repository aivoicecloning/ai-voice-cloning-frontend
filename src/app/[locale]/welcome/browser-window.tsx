import type { ReactNode } from "react";
import icon from "@/app/icon.svg";
import { Icon } from "@/components/icons";
import { extension } from "@/lib/site";

type Props = {
  /** Says in words what the picture shows. */
  label: string;
  tab?: ReactNode;
  address: ReactNode;
  /** The buttons between the address and the account. */
  tools: ReactNode;
  children?: ReactNode;
};

/** A browser drawn with elements, so that its words are in the language of the page and stay sharp. */
export function BrowserWindow({ label, tab, address, tools, children }: Props) {
  const lamp = "size-4 rounded-full";
  return (
    <div role="img" aria-label={label} data-theme="dark" className="picture overflow-hidden rounded-2xl border border-line shadow-xl">
      <div
        aria-hidden
        className="flex aspect-[1.6] flex-col bg-[radial-gradient(circle_at_85%_110%,#2fa877_0,transparent_45%),radial-gradient(circle_at_10%_0%,#0f7a56_0,transparent_50%),linear-gradient(135deg,#0a3d2c,#06241a)] p-3 pt-7 text-base text-ink"
      >
        <div className="flex h-12 items-end gap-3 rounded-t-xl border-x border-t border-line bg-bg ps-5">
          <span className="flex gap-2.5 self-center">
            <span className={`${lamp} bg-[#ff5f57]`} />
            <span className={`${lamp} bg-[#febc2e]`} />
            <span className={`${lamp} bg-[#28c840]`} />
          </span>
          <span className="ms-3 flex h-10 w-68 items-center gap-2.5 rounded-t-xl bg-surface px-4">
            <span className="flex min-w-0 flex-1 items-center gap-2.5">{tab}</span>
            <Icon name="close" className="size-4.5" />
          </span>
          <Icon name="plus" className="mb-2.5 size-5" />
        </div>
        <div className="flex h-16 items-center gap-4 border-x border-line bg-surface px-5">
          <Icon name="arrow" className="size-6 -scale-x-100 rtl:scale-x-100" />
          <Icon name="arrow" className="size-6 text-muted opacity-60 rtl:-scale-x-100" />
          <Icon name="reload" className="size-6 rtl:-scale-x-100" />
          <span className="flex h-11 min-w-0 flex-1 items-center gap-3 rounded-full border border-line bg-bg px-5 text-muted">{address}</span>
          {tools}
          <span className="flex size-9 items-center justify-center rounded-full bg-accent font-medium text-on-accent">A</span>
          <Icon name="more" className="size-6" />
        </div>
        {children}
      </div>
    </div>
  );
}

/** The icon of the extension as the toolbar shows it. */
export function ExtensionIcon({ className }: { className: string }) {
  // eslint-disable-next-line @next/next/no-img-element -- a tiny vector file needs no optimisation
  return <img src={icon.src} alt="" className={`shrink-0 ${className}`} />;
}

export const ExtensionTab = () => (
  <>
    <ExtensionIcon className="size-5" />
    <span className="truncate text-sm">{extension.name}</span>
  </>
);

/** A yellow circle around the thing an arrow points at. The arrow is placed from the circle. */
export function Target({ children, arrow }: { children: ReactNode; arrow: ReactNode }) {
  return (
    <span className="relative flex size-13 shrink-0 items-center justify-center rounded-full bg-marker/10 shadow-[0_0_calc(var(--spacing)*4)_rgb(255_210_46/0.35)] outline-[calc(var(--spacing)*0.8)] outline-marker outline-solid">
      {children}
      {arrow}
    </span>
  );
}

/** Drawn by hand: a thin tail that grows towards a wide head. Points to the right, from the bottom to the top. */
export function Arrow({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 200 110" className={`absolute z-10 overflow-visible text-marker ${className}`} fill="currentColor">
      <path d="M4 104C44 46 104 22 180 34L178 52C108 40 54 58 9 107Q4 110 4 104Z" />
      <path d="M150 7 188 44 137 72" fill="none" stroke="currentColor" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function StepNumber({ children, className }: { children: ReactNode; className: string }) {
  return (
    <span className={`absolute z-10 flex size-15 items-center justify-center rounded-full bg-marker text-3xl font-bold text-on-marker ${className}`}>
      {children}
    </span>
  );
}
