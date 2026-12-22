import { expect, test } from "@playwright/test";

const PATHS = ["", "/pricing", "/use-cases", "/use-cases/audiobooks", "/about", "/privacy", "/terms"];

for (const locale of ["en", "ru"]) {
  for (const path of PATHS) {
    test(`/${locale}${path} is ready for search engines and fits the screen`, async ({ page }) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      await page.goto(`/${locale}${path}`);

      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/${locale}${path}$`));
      await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(3);
      await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
      const description = await page.locator('meta[name="description"]').getAttribute("content");
      expect(description!.length).toBeGreaterThan(60);
      expect(description!.length).toBeLessThan(180);
      for (const json of await page.locator('script[type="application/ld+json"]').allTextContents()) JSON.parse(json);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      expect(problems).toEqual([]);
    });
  }
}

test("prices are in the HTML itself", async ({ request }) => {
  expect(await (await request.get("/en/pricing")).text()).toContain("$15");
});

test("the root address follows the language of the browser", async ({ request }) => {
  const response = await request.get("/", { headers: { "Accept-Language": "ru" }, maxRedirects: 0 });
  expect(response.headers().location).toMatch(/\/ru$/);
});

test("unknown pages answer with 404", async ({ request }) => {
  expect((await request.get("/en/nothing-here")).status()).toBe(404);
});

test("unknown use cases are not indexed", async ({ request }) => {
  // The status depends on whether the page has started to stream, the tag is always there.
  expect(await (await request.get("/en/use-cases/nothing-here")).text()).toContain('name="robots" content="noindex"');
});
