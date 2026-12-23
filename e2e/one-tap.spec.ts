import { expect, test, type Page } from "@playwright/test";

const person = { isGuest: false, email: "maria@example.com", displayName: "Maria", balance: 300, maxCharacters: 5000, isAdmin: false };

/** Counts the offers of One Tap instead of showing them. */
async function replaceGoogle(page: Page, session?: object) {
  let current = session;
  await page.route("https://accounts.google.com/gsi/client", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `
        window.offers = 0;
        window.initializations = 0;
        window.google = { accounts: { id: {
          initialize: ({ callback }) => { window.initializations++; window.accept = () => callback({ credential: "test" }); },
          renderButton: () => {},
          prompt: () => { window.offers++; },
          cancel: () => {},
        } } };`,
    }),
  );
  await page.route("**/api/session/google", (route) => route.fulfill({ json: (current = person) }));
  await page.route("**/api/session", (route) => {
    if (route.request().method() === "DELETE") current = undefined;
    return route.fulfill(current ? { json: current } : { status: 204 });
  });
}

const read = (page: Page, name: "offers" | "initializations") =>
  page.evaluate((name) => (window as unknown as Record<string, number>)[name], name);

test("a visitor is offered One Tap once after five seconds and stays on the page", async ({ page }) => {
  await replaceGoogle(page);
  await page.goto("/about");
  await expect.poll(() => read(page, "offers")).toBe(0);
  await page.waitForTimeout(3000);
  expect(await read(page, "offers")).toBe(0);
  await expect.poll(() => read(page, "offers")).toBe(1);
  expect(await read(page, "initializations")).toBe(1);

  await page.evaluate(() => (window as unknown as { accept: () => void }).accept());
  await page.locator("header summary[title=Account]").click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await page.waitForTimeout(5500);
  expect(await read(page, "offers")).toBe(1);
  await expect(page).toHaveURL(/\/about$/);
});

test("One Tap is not offered to a person who has signed in", async ({ page }) => {
  await replaceGoogle(page, person);
  await page.goto("/about");
  await page.waitForTimeout(6000);
  expect(await read(page, "offers") ?? 0).toBe(0);
});

test("One Tap waits until the open window is closed", async ({ page }) => {
  await replaceGoogle(page);
  await page.goto("/");
  await page.getByRole("button", { name: "Your voice" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.waitForTimeout(6000);
  expect(await read(page, "offers")).toBe(0);
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await expect.poll(() => read(page, "offers"), { timeout: 7000 }).toBe(1);
});
