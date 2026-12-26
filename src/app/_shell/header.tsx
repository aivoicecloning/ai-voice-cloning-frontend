"use client";

import { useTranslations } from "next-intl";
import icon from "@/app/icon.svg";
import { usePaywall } from "@/features/pricing/paywall-provider";
import { AccountMenu } from "@/features/session/account-menu";
import { Link, usePathname } from "@/i18n/navigation";
import { TokenBadgeSlot } from "@/features/studio/token-badge";
import { site } from "@/lib/site";
import { Dropdown } from "@/components/dropdown";
import { Icon } from "@/components/icons";
import { secondaryButton } from "@/components/styles";
import { LocaleSwitch } from "@/components/locale-switch";
import { ThemeToggle } from "@/components/theme-toggle";

const LINKS = [
  { key: "howItWorks", href: "/#how-it-works" },
  { key: "useCases", href: "/use-cases" },
  { key: "pricing", href: "/pricing" },
  { key: "faq", href: "/#faq" },
  { key: "about", href: "/about" },
] as const;

/** In the web app it is as wide as the page and has no links on narrow screens. */
export function Header() {
  const openPaywall = usePaywall();
  const pathname = usePathname();
  const isApp = pathname === "/app";
  const hasBadge = isApp || pathname === "/";
  const t = useTranslations("nav");
  const tProjects = useTranslations("projects");
  const links = LINKS.map(({ key, href }) => (
    <Link
      key={key}
      href={href}
      className="rounded-lg px-2 py-2 -outline-offset-2 whitespace-nowrap text-muted transition-colors hover:text-ink"
    >
      {t(key)}
    </Link>
  ));

  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur">
      <div
        className={`mx-auto flex min-h-16 items-center gap-x-1 px-4 max-md:flex-wrap sm:gap-x-2 sm:px-6 ${isApp ? "max-w-6xl" : "max-w-7xl"} ${hasBadge ? "max-md:pt-2" : ""}`}
      >
        <Link
          href="/"
          className={`flex min-w-min flex-1 basis-0 items-center gap-2 text-lg leading-tight font-semibold tracking-tight ${isApp ? "lg:min-w-max lg:flex-[0_999_17rem]" : "xl:flex-none"}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- a tiny vector file needs no optimisation */}
          <img src={icon.src} alt="" width={28} height={28} />
          {site.name}
        </Link>
        {/* The links that do not fit go to the second line, which is cut off. */}
        <nav
          aria-label={t("main")}
          className={`me-auto hidden h-[2.40625rem] flex-wrap overflow-hidden text-[15px] ${isApp ? "lg:flex" : "xl:flex"}`}
        >
          {links}
        </nav>
        <TokenBadgeSlot isUsed={hasBadge} />
        {!isApp && (
          <Link href="/app" className={`${secondaryButton} min-h-10! px-3! text-[15px] whitespace-nowrap max-lg:hidden`}>
            {tProjects("openApp")}
          </Link>
        )}
        <LocaleSwitch isShort={isApp} />
        <ThemeToggle />
        <AccountMenu onBuy={() => openPaywall()} />
        {!isApp && (
          <Dropdown label={t("menu")} trigger={<Icon name="menu" />} className="xl:hidden">
            <nav aria-label={t("menu")} className="flex flex-col">
              <Link href="/app" className="rounded-lg px-2 py-2 font-medium lg:hidden">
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
