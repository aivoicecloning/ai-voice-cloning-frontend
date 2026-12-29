import { expect, test } from "@playwright/test";
import { directionOf, routing } from "../src/i18n/routing";
import { LEGAL_ONLY_LANGUAGES, LEGAL_PATHS } from "../src/lib/legal";

const PATHS = ["", "/pricing", "/use-cases", "/use-cases/audiobooks", "/guide", "/developers", "/about", ...Object.values(LEGAL_PATHS)];

/** Every page is checked in these languages, one of them is written from right to left. The rest get the home page. */
const FULLY_CHECKED = ["en", "ru", "ar"];

const legalOnly = Object.keys(LEGAL_ONLY_LANGUAGES);
const isLegal = (path: string) => (Object.values(LEGAL_PATHS) as string[]).includes(path);

for (const locale of routing.locales) {
  for (const path of FULLY_CHECKED.includes(locale) ? PATHS : [""]) {
    const address = (locale === "en" ? "" : `/${locale}`) + path;
    test(`${address || "/"} is ready for search engines and fits the screen`, async ({ page }) => {
      const problems: string[] = [];
      page.on("pageerror", (error) => problems.push(error.message));
      await page.goto(address || "/");

      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("html")).toHaveAttribute("dir", directionOf(locale));
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`^https?://[^/]+${address}/?$`));
      await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(routing.locales.length + 1 + (isLegal(path) ? legalOnly.length : 0));
      await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
      const description = await page.locator('meta[name="description"]').getAttribute("content");
      expect(description!.length).toBeGreaterThan(["ja", "ko", "zh"].includes(locale) ? 30 : 60);
      expect(description!.length).toBeLessThan(180);
      for (const json of await page.locator('script[type="application/ld+json"]').allTextContents()) JSON.parse(json);

      // window.innerWidth is of no use here: on a phone it grows together with the content.
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width).toBeLessThanOrEqual(page.viewportSize()!.width);
      expect(problems).toEqual([]);
    });
  }
}

test("a use case has a preview image of its own", async ({ page, request }) => {
  for (const locale of ["", "/ru"]) {
    await page.goto(`${locale}/use-cases/audiobooks`);
    const address = await page.locator('meta[property="og:image"]').getAttribute("content");
    const { pathname } = new URL(address!);
    expect(pathname).toBe(`${locale}/use-cases/audiobooks/opengraph-image`);
    const response = await request.get(pathname, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toBe("image/png");
  }
});

test("the scenes can be listened to", async ({ page, request }) => {
  await page.goto("/ru/use-cases/audiobooks");
  await expect(page.locator("main li button")).toHaveCount(3);
  const sources = await page.locator("main li audio").evaluateAll((all) => all.map((audio) => audio.getAttribute("src")));
  for (const source of sources) {
    // Safari plays only files that can be requested in parts.
    const response = await request.get(source!, { headers: { Range: "bytes=0-99" } });
    expect(response.status(), source!).toBe(206);
    expect(response.headers()["content-type"]).toBe("audio/mpeg");
  }
});

test("the About page names the author", async ({ request }) => {
  const html = await (await request.get("/about")).text();
  expect(html).toContain('href="https://www.linkedin.com/in/vladimirchernetsov/"');
  expect(html).toContain('href="https://vladcher.substack.com"');
});

test("prices are in the main part of the HTML itself", async ({ request }) => {
  const html = await (await request.get("/pricing")).text();
  expect(html.slice(html.indexOf("<main"), html.indexOf("</main>"))).toContain("$27.99");
});

test("every page links to itself in the other languages", async ({ request }) => {
  for (const path of ["", "/pricing", "/ru/use-cases/audiobooks", "/ar/guide"]) {
    const html = await (await request.get(path || "/")).text();
    const footer = html.slice(html.indexOf("<footer"), html.indexOf("</footer>"));
    const links = [...footer.matchAll(/<a [^>]*>/g)].filter(([tag]) => /hreflang=/i.test(tag)).map(([tag]) => /href="([^"]*)"/.exec(tag)![1]);
    const page = path.replace(/^\/(ru|ar)(?=\/)/, "");
    expect(links).toEqual(routing.locales.map((locale) => (locale === "en" ? "" : `/${locale}`) + page || "/"));
  }
});

test("the root address is English for every browser", async ({ request }) => {
  const response = await request.get("/", { headers: { "Accept-Language": "ru" }, maxRedirects: 0 });
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('<html lang="en"');
});

test("addresses with /en lead to the ones without it", async ({ request }) => {
  const response = await request.get("/en/pricing", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers().location).toMatch(/^(https?:\/\/[^/]+)?\/pricing$/);
});

test("unknown pages answer with 404", async ({ request }) => {
  expect((await request.get("/nothing-here")).status()).toBe(404);
});

test("unknown use cases answer with 404 at once", async ({ request }) => {
  for (const start of ["", "/ru", "/en"]) {
    const response = await request.get(`${start}/use-cases/nothing-${Date.now()}`);
    expect(response.status()).toBe(404);
    expect(await response.text()).toContain('name="robots" content="noindex"');
  }
});

test("the sitemap lists every page and looks like a tree", async ({ page }) => {
  await page.goto("/sitemap.xml");
  const lines = await page.locator("loc").evaluateAll((elements) =>
    elements.map((element) => {
      const branch = getComputedStyle(element, "::before").content.replace(/^"|"$|^none$/g, "");
      return branch + new URL(element.textContent!).pathname;
    }),
  );
  expect(lines).toHaveLength(16 * routing.locales.length + Object.keys(LEGAL_PATHS).length * legalOnly.length);
  expect(lines).toEqual(expect.arrayContaining(["/", "├─ /pricing", "│  ├─ /use-cases/audiobooks", "/ru", "├─ /ru/terms", "│  ├─ /terms/cs", "└─ /ru/privacy"]));
});

test("the documents have more languages than the website", async ({ page }) => {
  for (const path of Object.values(LEGAL_PATHS)) {
    await page.goto(`${path}/cs`);
    await expect(page.locator("main [lang=cs] h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`${path}/cs$`));
  }
  expect((await page.goto("/terms/xx"))?.status()).toBe(404);
});

test("every icon of the website exists", async ({ page, request }) => {
  await page.goto("/");
  const linked = await page
    .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
    .evaluateAll((links) => links.map((link) => (link as HTMLLinkElement).href));
  expect(linked).toHaveLength(3);
  const { icons } = (await (await request.get("/manifest.webmanifest")).json()) as { icons: { src: string }[] };
  for (const address of [...linked, ...icons.map((icon) => icon.src)]) {
    const response = await request.get(address);
    expect(response.headers()["content-type"], address).toMatch(/^image\//);
  }
});
