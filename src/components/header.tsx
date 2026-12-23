"use client";

import { useTranslations } from "next-intl";
import icon from "@/app/icon.svg";
import { AccountMenu } from "@/features/session/account-menu";
import { Link, usePathname } from "@/i18n/navigation";
import { TokenBadgeSlot } from "@/features/studio/token-badge";
import { site } from "@/lib/site";
import { Dropdown } from "./dropdown";
import { Icon } from "./icons";
import { secondaryButton } from "./styles";
import { LocaleSwitch } from "./locale-switch";
import { ThemeToggle } from "./theme-toggle";

const LINKS = [
  { key: "howItWorks", href: "/#how-it-works" },
  { key: "useCases", href: "/use-cases" },
  { key: "pricing", href: "/pricing" },
  { key: "faq", href: "/#faq" },
  { key: "about", href: "/about" },
] as const;

/** The web app has its own one: with the tokens, and without the links on narrow screens. */
export function Header() {
  const isApp = usePathname() === "/app";
  const t = useTranslations("nav");
  const tProjects = useTranslations("projects");
  const links = LINKS.map(({ key, href }) => (
    <Link
      key={key}
      href={href}
      className={`rounded-lg py-2 text-muted transition-colors hover:text-ink ${isApp ? "px-2 -outline-offset-2 whitespace-nowrap" : "px-3"}`}
    >
      {t(key)}
    </Link>
  ));

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
      <div
        className={`mx-auto flex min-h-16 max-w-6xl items-center gap-x-2 px-4 sm:px-6 ${isApp ? "max-md:flex-wrap max-md:pt-2" : ""}`}
      >
        <Link
          href="/"
          className={`me-auto flex items-center gap-2 text-lg leading-tight font-semibold tracking-tight ${isApp ? "lg:me-0 lg:min-w-max lg:shrink-[999] lg:basis-[17rem]" : ""}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- a tiny vector file needs no optimisation */}
          <img src={icon.src} alt="" width={28} height={28} />
          {site.name}
        </Link>
        {isApp && (
          <>
            {/* The links start above the studio. Those that do not fit go to the second line, which is cut off. */}
            <nav
              aria-label={t("main")}
              className="me-auto hidden h-[2.40625rem] flex-wrap overflow-hidden text-[15px] lg:flex"
            >
              {links}
            </nav>
            <TokenBadgeSlot />
          </>
        )}
        {!isApp && (
          <>
            <nav aria-label={t("main")} className="me-2 hidden text-[15px] lg:flex">
              {links}
            </nav>
            <Link href="/app" className={`${secondaryButton} min-h-10! px-3! text-[15px] whitespace-nowrap max-sm:hidden`}>
              {tProjects("openApp")}
            </Link>
          </>
        )}
        <LocaleSwitch isShort={isApp} />
        <ThemeToggle />
        <AccountMenu />
        {!isApp && (
          <Dropdown label={t("menu")} trigger={<Icon name="menu" />} className="lg:hidden">
            <nav aria-label={t("menu")} className="flex flex-col">
              <Link href="/app" className="rounded-lg px-3 py-2 font-medium sm:hidden">
                {tProjects("openApp")}
              </Link>
              {links}
            </nav>
          </Dropdown>
        )}
      </div>
    </header>
  );
}
