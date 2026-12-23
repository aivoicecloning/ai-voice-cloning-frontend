import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { hasLocale } from "next-intl";
import { ImageResponse } from "next/og";
import { loadMessages } from "@/i18n/messages";
import { routing, type Locale } from "@/i18n/routing";
import { site } from "@/lib/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = site.name;

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

/** The library that draws the image gets the letters of these scripts wrong, their image is in English. */
const UNSUPPORTED: readonly Locale[] = ["ar", "el", "he", "hi", "km", "lo", "my", "th"];

export default async function OpenGraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isSupported = hasLocale(routing.locales, locale) && !UNSUPPORTED.includes(locale);
  const { home } = await loadMessages(isSupported ? locale : routing.defaultLocale);

  const logo = await readFile(join(process.cwd(), "src/app/icon.svg"), "base64");

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: 80,
        background: "#0b6b4b",
        color: "#ffffff",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", width: 620 }}>
        <div style={{ fontSize: 32, opacity: 0.8 }}>{site.name}</div>
        <div style={{ fontSize: 76, lineHeight: 1.1, marginTop: 24 }}>{home.title}</div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- this is a picture, not a page */}
      <img src={`data:image/svg+xml;base64,${logo}`} alt="" width={400} height={400} />
    </div>,
    size,
  );
}
