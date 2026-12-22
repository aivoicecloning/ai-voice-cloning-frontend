import { defineConfig, devices } from "@playwright/test";

/** Needs a built site and a running backend, see README.md. */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  use: {
    baseURL: process.env.SITE_URL ?? "http://localhost:3000",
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
