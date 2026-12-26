import type { Metadata, Viewport } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages, getTranslations } from "next-intl/server";
import { Onest } from "next/font/google";
import { Suspense } from "react";
import { EarlyPress } from "@/components/early-press";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { JsonLd } from "@/components/json-ld";

import { ConsentBar } from "@/features/consent/consent-bar";
import { PageViews } from "@/features/analytics/page-views";
import { PaymentReturn } from "@/features/pricing/payment-return";
import { PaywallProvider } from "@/features/pricing/paywall-provider";
import { GoogleOneTap } from "@/features/session/google-one-tap";
import { SessionProvider } from "@/features/session/session";
import { directionOf, routing } from "@/i18n/routing";
import { ClientServices } from "@/lib/client-services";
import { QueryProvider } from "@/lib/query-client";
import { absoluteUrl } from "@/lib/seo";
import { author, site } from "@/lib/site";
import { THEME_KEY } from "@/lib/theme";
import "../globals.css";
import icon from "../icon.svg";

const onest = Onest({ subsets: ["latin", "cyrillic"], variable: "--font-onest" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s | ${site.name}` },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f4f0" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1512" },
  ],
};

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

/** Runs before the first paint, otherwise the dark theme would flash white. */
const THEME_SCRIPT = `document.documentElement.dataset.theme=(()=>{try{return localStorage.getItem("${THEME_KEY}")}catch{}})()||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light")`;

/** Notes a press on a button that does not react yet, see EarlyPress. Any later press takes its place. */
const PRESS_SCRIPT = `addEventListener("click",e=>{window.earlyPress=e.target.closest("button[type=button]")},true)`;

export default async function RootLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await getLocale();
  const t = await getTranslations("nav");
  // Only the texts of interactive parts are sent to the browser.
  const { account, admin, consent, dialog, errors, nav, newVoice, portal, pricing, projects, signIn, studio, training } = await getMessages();

  return (
    <html lang={locale} dir={directionOf(locale)} className={onest.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: PRESS_SCRIPT }} />
      </head>
      <body className="font-sans antialiased">
        <JsonLd
          data={{
            "@type": "Organization",
            name: site.name,
            url: site.url,
            logo: site.url + icon.src,
            founder: { "@type": "Person", name: author.name, sameAs: author.links.map(({ url }) => url) },
          }}
        />
        <JsonLd data={{ "@type": "WebSite", name: site.name, url: absoluteUrl(locale, ""), inLanguage: locale }} />
        <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-surface focus:p-3">
          {t("skip")}
        </a>
        <NextIntlClientProvider messages={{ account, admin, consent, dialog, errors, nav, newVoice, portal, pricing, projects, signIn, studio, training }}>
          <ClientServices>
          <QueryProvider>
            <SessionProvider>
              <PaywallProvider>
                <GoogleOneTap />
                <Header />
                <main id="content">{children}</main>
                <Suspense>
                  <PaymentReturn />
                </Suspense>
              </PaywallProvider>
            </SessionProvider>
          </QueryProvider>
          </ClientServices>
          <Footer />
          <PageViews />
          <ConsentBar />
          <EarlyPress />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
