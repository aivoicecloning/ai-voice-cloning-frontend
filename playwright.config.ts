import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.SITE_URL ?? "http://localhost:3000";
/** The question about cookies is answered already, so that it does not cover the page. */
const consent = { name: "consent", value: JSON.stringify({ analytics: true, at: Date.now() }) };

/** Needs a built site and a running backend, see README.md. */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  use: {
    baseURL,
    storageState: { cookies: [], origins: [{ origin: new URL(baseURL).origin, localStorage: [consent] }] },
    channel: "chrome",
    launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] },
  },
  projects: [
    { name: "desktop", use: devices["Desktop Chrome"] },
    { name: "mobile", use: devices["Pixel 7"] },
  ],
  webServer: process.env.SITE_URL
    ? undefined
    : { command: "pnpm start", url: "http://localhost:3000/en", reuseExistingServer: true },
});
