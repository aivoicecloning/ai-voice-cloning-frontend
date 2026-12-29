import { expect, test } from "@playwright/test";

test("the welcome page explains the first steps and leads to the app", async ({ page }) => {
  await page.goto("/welcome");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByRole("heading", { level: 2 })).toHaveCount(4);
  const start = page.getByRole("main").locator('a[href="/app"]');
  await expect(start).toHaveAttribute("target", "_blank");
  await page.goto("/ar/welcome");
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.getByRole("main").locator('a[href="/ar/app"]')).toBeVisible();
});

test("the reason for removing the extension is saved", async ({ page }) => {
  const sent: unknown[] = [];
  let isBroken = true;
  await page.route("**/api/uninstall-feedback", (route) => {
    sent.push(route.request().postDataJSON());
    return isBroken ? route.abort() : route.fulfill({ status: 201, json: {} });
  });
  await page.goto("/ru/uninstall");
  const answer = page.getByRole("textbox");
  const send = page.locator("main button[type=submit]");
  await send.click();
  expect(sent).toHaveLength(0);

  await answer.fill("  Не нашёл свой язык ");
  await send.click();
  await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
  // Nothing has to be written again.
  await expect(answer).toHaveValue("  Не нашёл свой язык ");
  isBroken = false;
  await send.click();
  await expect(page.getByRole("main").getByRole("status")).toBeVisible();
  expect(sent.at(-1)).toEqual({ text: "Не нашёл свой язык", locale: "ru" });
});
