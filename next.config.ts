import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "microphone=(self), camera=(), geolocation=()" },
  // Signing in opens a popup that has to talk back to this window.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
  // After a visit to /ru it would take /pricing for one more language and ask for it again and again without an end.
  experimental: { optimisticRouting: false },
  // The guide is read from the disk, the build does not notice such files by itself.
  outputFileTracingIncludes: { "/[locale]/guide": ["./content/guide/*.md"] },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  headers: async () => [
    { source: "/:path*", headers: securityHeaders },
    { source: "/audio/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
  ],
  // In production the reverse proxy sends /api to the backend before it gets here.
  rewrites: async () => [
    { source: "/api/mcp", destination: `${process.env.MCP_URL ?? "http://127.0.0.1:8000"}/api/mcp` },
    { source: "/api/:path*", destination: `${process.env.API_URL ?? "http://localhost:5080"}/api/:path*` },
  ],
};

export default createNextIntlPlugin()(nextConfig);
