import { useTranslations } from "next-intl";
import { ConsentLinks } from "@/features/consent/consent-links";
import { Link } from "@/i18n/navigation";
import { LEGAL_DETAILS } from "@/lib/legal-details";
import { site } from "@/lib/site";
import { USE_CASES } from "@/lib/use-cases";
import { LanguageLinks } from "@/components/language-links";
import { container } from "@/components/styles";

const PAGES = [
  { key: "pricing", href: "/pricing" },
  { key: "guide", href: "/guide" },
  { key: "about", href: "/about" },
  { key: "terms", href: "/terms" },
  { key: "acceptableUse", href: "/acceptable-use" },
  { key: "refund", href: "/refund" },
  { key: "privacy", href: "/privacy" },
] as const;

export function Footer() {
  const t = useTranslations("nav");
  const tCase = useTranslations("useCases.items");
  const text = "text-muted transition-colors hover:text-ink";
  // These pages are opened rarely, so they are not loaded in advance.
  const link = { prefetch: false, className: text };

  return (
    <footer className="mt-24 border-t border-line py-12">
      <div className={`${container} grid gap-10 text-[15px] sm:grid-cols-[1fr_auto_auto] sm:gap-20`}>
        <div>
          <p className="font-semibold">{site.name}</p>
          {site.email && (
            <a href={`mailto:${site.email}`} className={`${text} mt-2 block`}>
              {site.email}
            </a>
          )}
          {site.sourceUrl && (
            <a href={site.sourceUrl} className={`${text} mt-2 block`}>
              {t("source")}
            </a>
          )}
        </div>
        <ul className="grid content-start gap-2">
          {USE_CASES.map((slug) => (
            <li key={slug}>
              <Link href={`/use-cases/${slug}`} {...link}>
                {tCase(`${slug}.name`)}
              </Link>
            </li>
          ))}
        </ul>
        <ul className="grid content-start gap-2">
          {PAGES.map(({ key, href }) => (
            <li key={key}>
              <Link href={href} {...link}>
                {t(key)}
              </Link>
            </li>
          ))}
          <li>
            <a href={`mailto:${LEGAL_DETAILS.abuseEmail}?subject=Report%20Abuse%20%2F%20Takedown`} className={text}>
              {t("reportAbuse")}
            </a>
          </li>
          <li>
            <Link href="/developers" {...link}>REST API · MCP</Link>
          </li>
          <ConsentLinks className={text} />
        </ul>
      </div>
      <div className={`${container} mt-10 text-[15px]`}>
        <LanguageLinks className={text} />
      </div>
    </footer>
  );
}
