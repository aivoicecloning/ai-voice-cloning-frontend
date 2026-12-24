import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { hasLocale } from "next-intl";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import { loadMessages } from "@/i18n/messages";
import { routing, type Locale } from "@/i18n/routing";
import { site } from "./site";

/** The picture shown next to a link in social networks and messengers. */
export const PREVIEW_SIZE = { width: 1200, height: 630 };

/** The library that draws the image gets the letters of these scripts wrong, their image is in English. */
const UNSUPPORTED: readonly Locale[] = ["ar", "el", "he", "hi", "km", "lo", "my", "th"];

export function loadPreviewMessages(locale: string) {
  const isSupported = hasLocale(routing.locales, locale) && !UNSUPPORTED.includes(locale);
  return loadMessages(isSupported ? locale : routing.defaultLocale);
}

export async function loadLogo() {
  return `data:image/svg+xml;base64,${await readFile(join(process.cwd(), "src/app/icon.svg"), "base64")}`;
}

type Props = { title: string; titleSize: number; logo?: string; children: ReactNode };

export function drawPreview({ title, titleSize, logo, children }: Props) {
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
      <div style={{ display: "flex", flexDirection: "column", width: 560 }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 32 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- this is a picture, not a page */}
          {logo && <img src={logo} alt="" width={64} height={64} style={{ marginRight: 16 }} />}
          <div style={{ opacity: 0.8 }}>{site.name}</div>
        </div>
        <div style={{ fontSize: titleSize, lineHeight: 1.1, marginTop: 24 }}>{title}</div>
      </div>
      {children}
    </div>,
    PREVIEW_SIZE,
  );
}
