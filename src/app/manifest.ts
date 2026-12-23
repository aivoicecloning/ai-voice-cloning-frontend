import type { MetadataRoute } from "next";
import icon192 from "@/assets/icon-192.png";
import icon512 from "@/assets/icon-maskable-512.png";
import { site } from "@/lib/site";
import icon from "./icon.svg";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.name,
    start_url: "/",
    display: "standalone",
    background_color: "#f2f4f0",
    theme_color: "#0b6b4b",
    icons: [
      { src: icon.src, sizes: "any", type: "image/svg+xml" },
      { src: icon192.src, sizes: "192x192", type: "image/png" },
      { src: icon512.src, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
