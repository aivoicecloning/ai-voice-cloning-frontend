import { expect, test, type Page } from "@playwright/test";

/** Nothing has been chosen yet, unlike in the other tests. */
test.use({ storageState: { cookies: [], origins: [] } });

const EVENTS = "**/api/analytics/events";
const bar = (page: Page) => page.getByRole("region", { name: "Cookies" });

/** Opens the page as if from the given country and collects what is counted. */
async function open(page: Page, country: string | null, path = "/about") {
  const counted: string[] = [];
  await page.route("**/api/region", (route) => (country === "?" ? route.fulfill({ status: 500 }) : route.fulfill({ json: { country } })));
  await page.route(EVENTS, (route) => {
    counted.push(route.request().postDataJSON().name);
    return route.fulfill({ status: 204 });
  });
  const region = page.waitForResponse("**/api/region");
  await page.goto(path);
  await region;
  return counted;
}

const visitor = (page: Page) => page.evaluate(() => localStorage.getItem("visitor"));

for (const country of ["DE", "GB", "CH", "RU", null, "?"]) {
  test(`nothing is counted before the consent, country ${country}`, async ({ page }) => {
    const counted = await open(page, country);
    await expect(bar(page)).toBeVisible();
    await page.waitForTimeout(300);
    expect(counted).toEqual([]);
    expect(await visitor(page)).toBeNull();

    const [accept, decline] = [bar(page).getByRole("button", { name: "Accept" }), bar(page).getByRole("button", { name: "Decline" })];
    const [first, second] = [await accept.boundingBox(), await decline.boundingBox()];
    expect([first!.width, first!.height, first!.y]).toEqual([second!.width, second!.height, second!.y]);
    expect(await accept.getAttribute("class")).toBe(await decline.getAttribute("class"));

    await accept.click();
    await expect(bar(page)).toHaveCount(0);
    await expect.poll(() => counted).toEqual(["page_view"]);
    expect(await visitor(page)).not.toBeNull();
  });
}

test("a refusal is kept and can be changed in the footer", async ({ page }) => {
  const counted = await open(page, "FR");
  await bar(page).getByRole("button", { name: "Decline" }).click();
  await page.reload();
  await page.getByRole("contentinfo").getByRole("button", { name: "Cookie settings" }).click();
  await expect(bar(page).getByRole("button", { name: "Decline" })).toHaveAttribute("aria-pressed", "true");
  expect(counted).toEqual([]);

  await bar(page).getByRole("button", { name: "Accept" }).click();
  await expect.poll(() => counted).toEqual(["page_view"]);
  await page.getByRole("contentinfo").getByRole("button", { name: "Cookie settings" }).click();
  await bar(page).getByRole("button", { name: "Decline" }).click();
  expect(await visitor(page)).toBeNull();
});

test("in the USA visits are counted until the person objects in the footer", async ({ page }) => {
  const counted = await open(page, "US");
  await expect.poll(() => counted).toEqual(["page_view"]);
  await expect(bar(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Do Not Sell or Share My Personal Information" }).click();
  await expect(page.getByText("Done, your visits are not counted.")).toBeVisible();
  await page.reload();
  await page.waitForTimeout(300);
  expect(counted).toEqual(["page_view"]);
  expect(await visitor(page)).toBeNull();
});

test("the browser can object for a person from the USA", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { value: true }));
  const counted = await open(page, "US");
  await expect(page.getByRole("button", { name: "Do Not Sell" })).toBeVisible();
  await page.waitForTimeout(300);
  expect(counted).toEqual([]);
});

test("in Russia signing in needs the agreement about personal data", async ({ page }) => {
  await page.route("**/api/session", (route) => route.fulfill({ status: 204 }));
  await open(page, "RU");
  await page.locator("header summary[title=Account]").click();
  const menu = page.locator("header details[open]");
  const google = menu.getByRole("button", { name: "Sign in with Google" });
  const agreement = menu.getByRole("checkbox", { name: "I agree to the processing of my personal data" });
  await expect(agreement).not.toBeChecked();
  await expect(google).toBeDisabled();
  await expect(menu.getByRole("link", { name: "privacy policy" })).toHaveAttribute("href", "/privacy");
  await agreement.check();
  await expect(google).toBeEnabled();
});

test("elsewhere there is no agreement about personal data", async ({ page }) => {
  await page.route("**/api/session", (route) => route.fulfill({ status: 204 }));
  await open(page, "DE");
  await page.locator("header summary[title=Account]").click();
  const menu = page.locator("header details[open]");
  await expect(menu.getByRole("button", { name: "Sign in with Google" })).toBeEnabled();
  await expect(menu.getByRole("checkbox")).toHaveCount(0);
});
