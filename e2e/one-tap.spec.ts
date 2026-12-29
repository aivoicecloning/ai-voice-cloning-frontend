import { expect, test, type Page } from "@playwright/test";

const person = { isGuest: false, email: "maria@example.com", displayName: "Maria", balance: 300, maxCharacters: 5000, isAdmin: false };

/** Counts what is asked of One Tap instead of showing it. */
async function replaceGoogle(page: Page, session?: object) {
  let current = session;
  await page.route("https://accounts.google.com/gsi/client", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `
        window.offers = 0;
        window.cancellations = 0;
        window.initializations = 0;
        window.google = { accounts: { id: {
          initialize: ({ callback }) => { window.initializations++; window.accept = () => callback({ credential: "test" }); },
          prompt: () => { window.offers++; },
          cancel: () => { window.cancellations++; },
        } } };`,
    }),
  );
  await page.route("**/api/session/google", (route) => route.fulfill({ json: (current = person) }));
  await page.route("**/api/session", (route) => {
    if (route.request().method() === "DELETE") current = undefined;
    return route.fulfill(current ? { json: current } : { status: 204 });
  });
}

const read = (page: Page, name: "offers" | "cancellations" | "initializations") =>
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
  await page.getByRole("button", { name: "Record your voice" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.waitForTimeout(6000);
  expect(await read(page, "offers")).toBe(0);
  await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
  await expect.poll(() => read(page, "offers"), { timeout: 7000 }).toBe(1);
});

test("One Tap stays when the person goes to another page", async ({ page }) => {
  await replaceGoogle(page);
  await page.goto("/about");
  await expect.poll(() => read(page, "offers"), { timeout: 7000 }).toBe(1);
  await page.locator("header a[href='/']").first().click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("tab", { name: "Voice cloning" })).toBeVisible();
  expect(await read(page, "cancellations")).toBe(0);
  await page.evaluate(() => (window as unknown as { accept: () => void }).accept());
  await page.locator("header summary[title=Account]").click();
  await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
});

// It appears on top of the menu and would catch the clicks on the buttons there.
test("One Tap gives way to the account menu", async ({ page }) => {
  await replaceGoogle(page);
  await page.goto("/about");
  const menu = page.locator("header summary[title=Account]");
  await menu.click();
  await expect(page.getByText("You are not signed in")).toBeVisible();
  await page.waitForTimeout(6000);
  expect(await read(page, "offers")).toBe(0);
  await menu.click();
  await expect.poll(() => read(page, "offers"), { timeout: 7000 }).toBe(1);

  const before = await read(page, "cancellations");
  await menu.click();
  await expect.poll(() => read(page, "cancellations")).toBeGreaterThan(before);
});
