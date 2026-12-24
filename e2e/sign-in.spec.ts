import { expect, test, type Page } from "@playwright/test";

const person = { isGuest: false, email: "maria@example.com", displayName: "Maria", balance: 300, maxCharacters: 5000, isAdmin: false };

const GOOGLE = "https://accounts.google.com/gsi/client";
const TELEGRAM = "https://oauth.telegram.org/js/telegram-login.js";
const oneTap = "id: { initialize: () => {}, prompt: () => {}, cancel: () => {} }";

const script = (page: Page, url: string, body: string) =>
  page.route(url, (route) => route.fulfill({ contentType: "text/javascript", body }));

/** Google answers a click on our button with the given code. The page keeps what it was asked for. */
const replaceGoogle = (page: Page, answer: string) =>
  script(
    page,
    GOOGLE,
    `window.google = { accounts: { ${oneTap}, oauth2: { initTokenClient: (options) => ({
      requestAccessToken: () => { window.asked = options; ${answer} },
    }) } } };`,
  );

/** The account menu with both buttons. */
async function openMenu(page: Page) {
  await page.goto("/about");
  await page.locator("header summary[title=Account]").click();
  const menu = page.locator("header details[open]");
  const button = (name: string) => menu.getByRole("button", { name: `Sign in with ${name}` });
  return { menu, google: button("Google"), telegram: button("Telegram") };
}

test.beforeEach(async ({ page }) => {
  await script(page, TELEGRAM, "");
  await page.route("**/api/session", (route) => route.fulfill({ status: 204 }));
});

test("the Google button lets the person choose an account and signs in", async ({ page }) => {
  await replaceGoogle(page, `options.callback({ access_token: "from-google" });`);
  await page.route("**/api/session/google", (route) => route.fulfill({ json: person }));
  const { menu, google } = await openMenu(page);

  const request = page.waitForRequest("**/api/session/google");
  await google.click();
  expect((await request).postDataJSON()).toEqual({ accessToken: "from-google" });
  await expect(menu.getByText(person.email)).toBeVisible();
  const asked = await page.evaluate(() => (window as unknown as { asked: Record<string, string> }).asked);
  expect(asked).toMatchObject({ prompt: "select_account", scope: "openid email profile" });
});

test("a refused Google account is reported", async ({ page }) => {
  await replaceGoogle(page, `options.callback({ access_token: "from-google" });`);
  await page.route("**/api/session/google", (route) => route.fulfill({ status: 401, json: { code: "google_token_invalid" } }));
  const { menu, google } = await openMenu(page);
  await google.click();
  await expect(menu.getByRole("alert")).toHaveText("Google sign-in failed. Please try again.");
});

test("a window that the browser has not let open is reported", async ({ page }) => {
  await replaceGoogle(page, `options.error_callback({ type: "popup_failed_to_open" });`);
  await script(page, TELEGRAM, `window.Telegram = { Login: { auth: () => { window.open("https://oauth.telegram.org/auth"); } } };`);
  await page.addInitScript(() => {
    window.open = () => null;
  });
  const { menu, google, telegram } = await openMenu(page);
  for (const button of [google, telegram]) {
    await button.click();
    await expect(menu.getByRole("alert")).toContainText("The sign-in window could not be opened.");
    await page.reload();
    await page.locator("header summary[title=Account]").click();
    await expect(menu.getByRole("alert")).toHaveCount(0);
  }
});

test("a window closed by the person is not an error", async ({ page }) => {
  await replaceGoogle(page, `options.error_callback({ type: "popup_closed" }); options.callback({ error: "access_denied" }); window.isAnswered = true;`);
  await script(page, TELEGRAM, `window.Telegram = { Login: { auth: (options, callback) => { callback({ error: "popup_closed" }); } } };`);
  const { menu, google, telegram } = await openMenu(page);
  await google.click();
  await page.waitForFunction(() => (window as unknown as { isAnswered?: boolean }).isAnswered);
  await telegram.click();
  await expect(menu.getByRole("alert")).toHaveCount(0);
});

// Privacy extensions either stop the scripts or replace them with empty ones.
for (const [state, answer] of Object.entries({ stopped: undefined, empty: "" })) {
  test(`a click tells that the scripts of Google and Telegram are ${state}`, async ({ page }) => {
    for (const url of [GOOGLE, TELEGRAM])
      await page.route(url, (route) =>
        answer === undefined ? route.abort() : route.fulfill({ contentType: "text/javascript", body: answer }),
      );
    const { menu, google, telegram } = await openMenu(page);
    await google.click();
    await expect(menu.getByRole("alert")).toHaveText("Google sign-in failed. Please try again.");
    await telegram.click();
    await expect(menu.getByRole("alert")).toHaveText("Telegram sign-in failed. Please try again.");
  });
}
