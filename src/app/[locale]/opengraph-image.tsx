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

const BARS = [90, 170, 260, 140, 330, 220, 380, 180, 300, 120, 240, 160, 80];

export default async function OpenGraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const isSupported = hasLocale(routing.locales, locale) && !UNSUPPORTED.includes(locale);
  const { home } = await loadMessages(isSupported ? locale : routing.defaultLocale);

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
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {BARS.map((height, index) => (
          <div key={index} style={{ width: 16, height, borderRadius: 8, background: "#dfeee4" }} />
        ))}
      </div>
    </div>,
    size,
  );
}
