import { expect, test, type Page } from "@playwright/test";

type Latest = { status: string; errorCode: string | null; createdAt: string } | null;

/** The whole backend is replaced: a real training takes a rented computer. */
async function replaceBackend(page: Page, { isAdmin = true, trainingIncluded = false, latest = null as Latest } = {}) {
  const state = { latest, unavailableCode: "", isAllowed: true, sent: [] as string[] };
  const became = (status: string, errorCode: string | null = null) =>
    (state.latest = { status, errorCode, createdAt: new Date().toISOString() });

  await page.route("**/api/**", (route) => route.fulfill({ json: [] }));
  await page.route("**/api/region", (route) => route.fulfill({ json: { country: "DE" } }));
  await page.route("**/api/languages", (route) => route.fulfill({ json: ["en", "ru"] }));
  await page.route(/\/api\/speech\?/, (route) => route.fulfill({ json: { items: [], total: 0 } }));
  await page.route("**/api/session", (route) =>
    route.fulfill({
      json: {
        isGuest: false, email: "maria@example.com", displayName: "Maria", balance: 300, maxCharacters: 5000, isAdmin,
        subscription: null, trainingIncluded,
      },
    }),
  );
  await page.route("**/api/voices", (route) =>
    route.fulfill({
      json: [
        { id: "own", name: "Grandmother", language: "en", isPreset: false, isTrained: false },
        { id: "ready", name: "Emma", language: "en", isPreset: true, isTrained: false },
      ],
    }),
  );
  await page.route("**/api/voices/own/training", (route) => {
    const method = route.request().method();
    if (method === "GET") return route.fulfill({ json: { isAllowed: state.isAllowed, unavailableCode: state.unavailableCode, latest: state.latest } });
    if (method === "DELETE") {
      became("cancelled");
      return route.fulfill({ status: 204 });
    }
    state.sent.push(route.request().postData() ?? "");
    return route.fulfill({ status: 202, json: became("queued") });
  });
  return { state, became };
}

const open = async (page: Page) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Train the voice Grandmother" }).click();
  return page.getByRole("dialog", { name: "Voice training" });
};

const speech = { name: "book.mp3", mimeType: "audio/mpeg", buffer: Buffer.from("speech") };

test("a voice is trained from a long recording", async ({ page }) => {
  await page.clock.install();
  const { state, became } = await replaceBackend(page, { isAdmin: false, trainingIncluded: true });
  const training = await open(page);

  const start = training.getByRole("button", { name: "Start training" });
  await expect(start).toBeDisabled();
  await training.locator("input[type=file]").setInputFiles(speech);
  await start.click();
  // Without the consent of the speaker nothing is sent.
  expect(state.sent).toHaveLength(0);
  await training.getByLabel(/my own voice/).check();
  await start.click();
  await expect(training.getByRole("status")).toContainText("is being trained");
  expect(state.sent[0]).toContain('name="consentConfirmed"');
  expect(state.sent[0]).toContain('filename="book.mp3"');

  became("completed");
  await page.clock.runFor(16_000);
  await expect(training.getByRole("status")).toContainText("The voice is trained");
  await training.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("radio", { name: /Grandmother/ }).locator("..")).toContainText("Trained");
});

test("a training can be stopped", async ({ page }) => {
  await replaceBackend(page, { latest: { status: "running", errorCode: null, createdAt: new Date().toISOString() } });
  const training = await open(page);
  await training.getByRole("button", { name: "Stop training" }).click();
  await expect(training.getByRole("button", { name: "Start training" })).toBeVisible();
});

test("a failed training says why", async ({ page }) => {
  await replaceBackend(page, {
    latest: { status: "failed", errorCode: "not_enough_speech", createdAt: new Date().toISOString() },
  });
  const training = await open(page);
  await expect(training.getByRole("alert")).toContainText("at least 5 minutes");
});

test("a free account is offered a plan instead of training", async ({ page }) => {
  await replaceBackend(page, { isAdmin: false });
  await page.goto("/");
  await page.getByRole("button", { name: "Train the voice Grandmother" }).click();
  await expect(page.getByRole("dialog", { name: "Buy tokens" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Voice training" })).toHaveCount(0);
});

test("a paid owner without a subscription has training in the app, only for their own voice", async ({ page }) => {
  const { state } = await replaceBackend(page, { isAdmin: false, trainingIncluded: true });
  await page.route("**/api/projects", route => route.fulfill({ json: [{ id: "default", name: "Default", isDefault: true }] }));
  await page.goto("/app");
  await expect(page.getByRole("button", { name: /Train the voice/ })).toHaveCount(1);
  state.isAllowed = false;
  state.unavailableCode = "training_limit_reached";
  await page.getByRole("button", { name: "Train the voice Grandmother" }).click();
  await expect(page.getByText("No voice trainings are left in this plan.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Start training" })).toHaveCount(0);
});

test("a disabled gateway is not a spent quota", async ({ page }) => {
  const { state } = await replaceBackend(page, { isAdmin: false, trainingIncluded: true });
  state.isAllowed = false;
  state.unavailableCode = "training_unavailable";
  const dialog = await open(page);
  await expect(dialog.getByText("Voice training is temporarily unavailable.")).toBeVisible();
});
