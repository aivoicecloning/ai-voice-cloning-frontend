import { expect, test, type Page } from "@playwright/test";

import { LEGAL_VERSION } from "../src/lib/legal";
import type { TokenPackage } from "../src/lib/models";

const person = { isGuest: false, email: "maria@example.com", displayName: "Maria", balance: 10, maxCharacters: 5000, isAdmin: false, subscription: null };
const packages = [
  { id: "start-month", tokens: 50_000, months: 1, price: 5.99, currency: "USD", prices: { USD: 5.99, EUR: 5.69, RUB: 600 }, acceptsPromo: false, limits: { voices: 10, projects: 20, activeJobs: 2, severalTexts: true, api: true, trainings: 1 } },
  { id: "start-year", tokens: 50_000, months: 12, price: 49.99, currency: "USD", prices: { USD: 49.99, EUR: 46.99, RUB: 5500 }, acceptsPromo: true, limits: { voices: 10, projects: 20, activeJobs: 2, severalTexts: true, api: true, trainings: 1 } },
  { id: "studio-month", tokens: 700_000, months: 1, price: 39.99, currency: "USD", prices: { USD: 39.99, EUR: 36.99, RUB: 4390 }, acceptsPromo: true, limits: { voices: 20, projects: 100, activeJobs: 3, severalTexts: true, api: true, trainings: 3 } },
  { id: "studio-year", tokens: 700_000, months: 12, price: 335.92, currency: "USD", prices: { USD: 335.92, EUR: 329.99, RUB: 39_990 }, acceptsPromo: true, limits: { voices: 20, projects: 100, activeJobs: 3, severalTexts: true, api: true, trainings: 3 } },
  { id: "payg", tokens: 1_000_000, months: 0, price: 69.99, currency: "USD", prices: { USD: 69.99, EUR: 64.99, RUB: 7690 }, acceptsPromo: false, limits: { voices: 20, projects: 100, activeJobs: 3, severalTexts: true, api: true, trainings: 3 } },
] satisfies TokenPackage[];
const TEXT = "This text costs more than there is";

type Account = typeof person | { isGuest: false; email: null; displayName: string; balance: number };
type Outcome = "paid" | "refused" | "pending" | "canceled";

/** Everything is replaced: the account, the web app, and the page where the card is entered. Voices are real. */
async function replacePayments(page: Page, { account, outcome = "paid" }: { account?: Account; outcome?: Outcome } = {}) {
  let session = account && { ...person, ...account };
  let checks = 0;
  const orders: Record<string, string>[] = [];

  await page.route("https://accounts.google.com/gsi/client", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `
        window.google = { accounts: {
          id: { initialize: () => {}, prompt: () => {}, cancel: () => {} },
          oauth2: { initTokenClient: ({ callback }) => ({ requestAccessToken: () => callback({ access_token: "test" }) }) },
        } };`,
    }),
  );
  await page.route("**/api/session/google", (route) => route.fulfill({ json: (session = { ...person }) }));
  await page.route("**/api/session", (route) => {
    if (route.request().method() === "DELETE") session = undefined;
    return route.fulfill(session ? { json: session } : { status: 204 });
  });
  await page.route("**/api/projects", (route) =>
    route.fulfill({ json: session ? [{ id: "default", name: "Default", isDefault: true }, { id: "book", name: "Book", isDefault: false }] : [] }),
  );
  await page.route(/\/api\/projects\/\w+\/texts\?/, (route) => route.fulfill({ json: [] }));
  await page.route(/\/api\/speech(\?|$)/, (route) =>
    route.request().method() === "GET"
      ? route.fulfill({ json: { items: [], total: 0 } })
      : route.fulfill({ status: 402, json: { code: "insufficient_tokens" } }),
  );
  await page.route("**/api/billing/packages", (route) => route.fulfill({ json: packages }));
  await page.route("**/api/billing/orders", (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: [] });
    const order = route.request().postDataJSON();
    if (order.email === "maria@example") return route.fulfill({ status: 400, json: { code: "email_invalid" } });
    orders.push(order);
    return route.fulfill({ json: { orderId: "1", url: "https://pay.test/card" } });
  });
  await page.route("https://pay.test/card", (route) => {
    const back = new URL(orders.at(-1)!.returnPath, page.url());
    back.searchParams.set("order", "1");
    if (outcome === "canceled") back.searchParams.set("payment", "canceled");
    return route.fulfill({ contentType: "text/html", body: `<h1>Card</h1><a href="${back}">Back</a>` });
  });
  await page.route("**/api/billing/orders/1", (route) => {
    const { tokens } = packages.find(({ id }) => id === orders.at(-1)!.packageId)!;
    // The first answer comes before the payment system has finished.
    const isFinished = ++checks > 1 && ["paid", "refused"].includes(outcome);
    if (isFinished && outcome === "paid") session!.balance = 10 + tokens;
    return route.fulfill({ json: { state: isFinished ? outcome : "pending", tokens, isTest: false } });
  });
  return orders;
}

/** The counter proves that the page has come alive and has noticed the text. */
async function type(page: Page) {
  // What is typed before the page is ready is lost.
  await expect(async () => {
    await page.getByRole("textbox", { name: "Text", exact: true }).fill(TEXT);
    await expect(page.getByText(`${TEXT.length} of 5,000 characters`)).toBeVisible({ timeout: 1000 });
  }).toPass();
}

const paywall = (page: Page) => page.getByRole("dialog", { name: "Buy tokens" });
const plans = (page: Page) => page.getByRole("listitem").filter({ has: page.locator("input[name=plan]") });
const choose = (page: Page, name: string) => plans(page).filter({ hasText: name }).click();
/** A subscription and a single purchase have different words on the button. */
const buy = (page: Page) => page.getByRole("button", { name: /^(Subscribe|Buy|Оформить подписку|Купить)$/ });
const agreement = (page: Page) => page.getByRole("checkbox", { name: /14/ });
/** Nothing is sold without the agreement to the terms. */
async function agreeAndBuy(page: Page) {
  await agreement(page).check();
  await buy(page).click();
}
const notice = (page: Page) => page.getByRole("status").filter({ has: page.getByRole("button", { name: "Close" }) });

/** Pays on the replaced page of the card, which only leads back. */
async function comeBack(page: Page) {
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
  await page.getByRole("link", { name: "Back" }).click();
}

test("whoever runs out of tokens pays and continues with the same text, voice and project", async ({ page }) => {
  const orders = await replacePayments(page, { account: person });
  await page.goto("/app?project=book");
  await type(page);
  await page.locator("[data-tab=ready]:visible").click();
  const voice = page.getByRole("radio").nth(1);
  await voice.check({ force: true });
  const nameOfChosen = () => page.getByRole("radio", { checked: true }).evaluate((radio) => radio.closest("label")!.textContent);
  const voiceName = await nameOfChosen();
  await page.getByLabel("Speak in").selectOption("de");

  await page.getByRole("button", { name: "Generate speech" }).click();
  await expect(plans(page).filter({ hasText: "Best value" })).toContainText("Studio");
  await choose(page, "Pay as You Go");
  await expect(paywall(page)).toContainText("Tokens do not expire");
  await agreeAndBuy(page);
  await comeBack(page);

  await expect(notice(page)).toContainText("Checking the payment");
  await expect(notice(page)).toContainText("1,000,000 tokens");
  await expect(notice(page)).toContainText("the tokens are on your account");
  await expect(page.getByRole("button", { name: "1,000,010 left" })).toBeVisible();
  await expect(page).toHaveURL(/\/app\?project=book$/);
  await expect(page.getByRole("textbox", { name: "Text", exact: true })).toHaveValue(TEXT);
  await expect.poll(nameOfChosen).toBe(voiceName);
  await expect(page.getByLabel("Speak in")).toHaveValue("de");
  await expect(page.getByRole("button", { name: "Generate speech" })).toBeEnabled();
  expect(orders).toEqual([{ packageId: "payg", returnPath: "/app?project=book", locale: "en", termsVersion: LEGAL_VERSION, agreement: expect.any(String) }]);
});

test("a package chosen before the scripts have loaded is not forgotten", async ({ page }) => {
  const orders = await replacePayments(page);
  let release = () => {};
  const isReleased = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/_next/static/**/*.js", async (route) => {
    await isReleased;
    await route.continue();
  });
  await page.goto("/pricing", { waitUntil: "commit" });
  await choose(page, "Pay as You Go");
  await agreeAndBuy(page);
  release();
  await page.getByRole("dialog", { name: "Sign in to buy tokens" }).getByRole("button", { name: "Google" }).click();
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
  expect(orders).toEqual([{ packageId: "payg", returnPath: "/app", locale: "en", termsVersion: LEGAL_VERSION, agreement: expect.any(String) }]);
});

test("a visitor signs in inside the window and gets to the card without choosing again", async ({ page }) => {
  const orders = await replacePayments(page);
  await page.goto("/ru/pricing");
  await choose(page, "Старт");
  await agreeAndBuy(page);
  const signIn = page.getByRole("dialog", { name: "Войдите, чтобы купить токены" });
  await expect(signIn).toBeVisible();
  expect(orders).toEqual([]);

  await signIn.getByRole("button", { name: "Google" }).click();
  await comeBack(page);
  await expect(page).toHaveURL(/\/ru\/app/);
  await expect(notice(page).or(page.getByText("Готово, токены на вашем счёте."))).toBeVisible();
  await expect(page.getByText("Готово, токены на вашем счёте.")).toBeVisible();
  await expect(page).toHaveURL(/\/ru\/app$/);
  expect(orders).toEqual([{ packageId: "start-year", currency: "RUB", returnPath: "/ru/app", locale: "ru", termsVersion: LEGAL_VERSION, agreement: expect.any(String) }]);
});

test("the home page gives the text back", async ({ page }) => {
  await replacePayments(page, { account: person });
  await page.goto("/");
  await type(page);
  await page.getByRole("button", { name: "10 left" }).click();
  await agreeAndBuy(page);
  await comeBack(page);
  await expect(notice(page)).toContainText("700,000 tokens");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("textbox", { name: "Text" })).toHaveValue(TEXT);

  // It is given back once.
  await page.reload();
  await page.locator("[data-tab=ready]:visible").click();
  await expect(page.getByRole("radio").first()).toBeAttached();
  await expect(page.getByRole("textbox", { name: "Text" })).toHaveValue("");
});

test("an account without an email address is asked for one", async ({ page }) => {
  const orders = await replacePayments(page, { account: { isGuest: false, email: null, displayName: "Maria", balance: 10 } });
  await page.goto("/pricing");
  await agreeAndBuy(page);
  const email = paywall(page).getByLabel("Email for the receipt");
  await email.fill("maria@example");
  await paywall(page).getByRole("button", { name: "Subscribe" }).click();
  await expect(paywall(page).getByRole("alert")).toHaveText("Enter a correct email address.");
  expect(orders).toEqual([]);

  await expect(email).toHaveValue("maria@example");
  await email.fill("maria@example.com");
  const answer = await holdAnswer(page, "**/api/billing/orders");
  await paywall(page).getByRole("button", { name: "Subscribe" }).click();
  await expect(preparing(page)).toBeVisible();

  await cancel(page);
  await expect(email).toHaveValue("maria@example.com");
  answer();
  await paywall(page).getByRole("button", { name: "Subscribe" }).click();
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
  expect(orders.at(-1)).toEqual({ packageId: "studio-year", returnPath: "/app", locale: "en", termsVersion: LEGAL_VERSION, agreement: expect.any(String), email: "maria@example.com" });
});

const currencies = (page: Page) => page.locator("summary").filter({ hasText: /^(USD|EUR|RUB)$/ });

test("prices are shown and paid in the chosen currency", async ({ page }) => {
  const orders = await replacePayments(page, { account: person });
  await page.goto("/pricing");
  await expect(plans(page)).toContainText([/\$4\.17/, /\$27\.99/, /\$69\.99/]);

  await currencies(page).click();
  await page.locator("[data-closes]").filter({ hasText: "RUB" }).click();
  await expect(currencies(page)).toHaveText("RUB");
  await expect(page.locator("[data-closes]").filter({ hasText: "EUR" })).toBeHidden();
  await expect(plans(page)).toContainText([/₽458\.33\s\/ month/, /₽3,332\.50\s\/ month/, /₽7,690/]);
  await expect(page.locator("form").filter({ has: plans(page) })).not.toContainText("$");

  // By keyboard: the arrows choose, Enter closes the list and buys nothing.
  await currencies(page).press("Enter");
  await page.getByRole("radio", { name: "RUB" }).press("ArrowUp");
  await expect(plans(page)).toContainText([/€3\.92/, /€27\.50/, /€64\.99/]);
  await page.getByRole("radio", { name: "EUR" }).press("Enter");
  await expect(currencies(page)).toBeFocused();
  expect(orders).toEqual([]);

  await agreeAndBuy(page);
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
  expect(orders).toEqual([{ packageId: "studio-year", currency: "EUR", returnPath: "/app", locale: "en", termsVersion: LEGAL_VERSION, agreement: expect.any(String) }]);
});

for (const [path, country, prices] of [
  ["/ru/pricing", "DE", [/458,33\s₽/, /3\s332,50\s₽/, /7\s690\s₽/]],
  ["/pricing", "FR", [/€3\.92/, /€27\.50/, /€64\.99/]],
  ["/de/pricing", "CH", [/\$/, /\$/, /\$/]],
  ["/pricing", "RU", [/\$4\.17/, /\$27\.99/, /\$69\.99/]],
] as const) {
  test(`${path} opened in ${country} has the right currency at once`, async ({ page, request }) => {
    const headers = { "CF-IPCountry": country };
    const html = await (await request.get(path, { headers })).text();
    const sign = { RUB: "₽", EUR: "€", USD: "$" };
    const currency = prices[0].source.includes("₽") ? "RUB" : prices[0].source.includes("€") ? "EUR" : "USD";
    expect(html).toMatch(new RegExp(`value="${currency}"[^>]*checked|checked[^>]*value="${currency}"`));

    await replacePayments(page, { account: person });
    await page.route("**/api/region", (route) => route.fulfill({ json: { country } }));
    // Only the page: other sites do not take the header.
    await page.route(`**${path}`, (route) => route.continue({ headers: { ...route.request().headers(), ...headers } }));
    await page.goto(path);
    await expect(plans(page)).toContainText([...prices]);
    await expect(plans(page).first()).toContainText(sign[currency]);
  });
}

test("prices stay in sight when the language changes", async ({ page, isMobile }) => {
  await replacePayments(page, { account: person });
  await page.goto("/pricing");
  await expect(plans(page)).toContainText([/\$4\.17/, /\$27\.99/, /\$69\.99/]);
  // The server is slow from now on.
  await page.route(/_rsc=/, async (route) => {
    await new Promise((done) => setTimeout(done, 700));
    await route.fallback().catch(() => {});
  });
  await page.evaluate(() => {
    const state = Object.assign(window, { gaps: 0, isWatched: true });
    const look = () => {
      const isShown = [...document.querySelectorAll("main input[name=plan]")].some((one) => one.closest("label")!.offsetParent);
      if (!isShown) state.gaps++;
      if (state.isWatched) requestAnimationFrame(look);
    };
    look();
  });
  for (const [language, price] of [["ru", /3\s332,50\s₽/], ["de", /27,99\s\$/]] as const) {
    // Under a heavy load of the computer a choice was lost now and then, never when looked at closely.
    await expect(async () => {
      await page.locator("header select:visible").first().selectOption(language);
      await expect(page.locator("html")).toHaveAttribute("lang", language, { timeout: 4000 });
    }).toPass();
    await expect(plans(page).filter({ hasText: price })).toBeVisible();
    await page.waitForTimeout(isMobile ? 1000 : 1500);
  }
  expect(await page.evaluate(() => (window as unknown as { gaps: number }).gaps)).toBe(0);
});

test("the window suggests a currency and keeps another one that was chosen", async ({ page }) => {
  const orders = await replacePayments(page, { account: person });
  await page.route("**/api/region", (route) => route.fulfill({ json: { country: "IT" } }));
  const answer = await holdAnswer(page, "**/api/billing/orders");
  await page.goto("/");
  await page.getByRole("button", { name: "10 left" }).click();
  await expect(currencies(page)).toHaveText("EUR");
  await currencies(page).click();
  await page.locator("[data-closes]").filter({ hasText: "USD" }).click();
  await agreeAndBuy(page);
  await cancel(page);
  await expect(currencies(page)).toHaveText("USD");
  await currencies(page).click();
  await page.locator("[data-closes]").filter({ hasText: "EUR" }).click();
  answer();
  await agreeAndBuy(page);
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
  expect(orders.at(-1)).toMatchObject({ packageId: "studio-year", currency: "EUR" });
});

test("nothing moves when another plan is chosen", async ({ page }) => {
  await replacePayments(page, { account: person });
  await page.goto("/pricing");
  // On the page, not on the screen: a click may scroll.
  const place = () => buy(page).evaluate((button) => button.getBoundingClientRect().top + window.scrollY);
  const before = await place();
  for (const code of ["", "MINUS20"]) {
    await page.getByLabel("Promo code").fill(code);
    for (const name of ["Pay as You Go", "Start", "Studio"]) {
      await choose(page, name);
      expect(await place()).toEqual(before);
    }
  }
});

test("the window keeps the currency after cancelling, and Escape closes only the list", async ({ page }) => {
  const orders = await replacePayments(page, { account: person });
  const answer = await holdAnswer(page, "**/api/billing/orders");
  await page.goto("/");
  await page.getByRole("button", { name: "10 left" }).click();
  await currencies(page).click();
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-closes]").filter({ hasText: "EUR" })).toBeHidden();
  await expect(paywall(page)).toBeVisible();
  await currencies(page).click();
  await page.locator("[data-closes]").filter({ hasText: "RUB" }).click();
  await agreeAndBuy(page);
  await cancel(page);
  await expect(currencies(page)).toHaveText("RUB");
  answer();
  await agreeAndBuy(page);
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
  expect(orders.at(-1)).toMatchObject({ packageId: "studio-year", currency: "RUB" });
});

/** The payment system takes its time. Returns what lets it answer. */
async function holdAnswer(page: Page, url: string) {
  let answer = () => {};
  const isAnswered = new Promise<void>((resolve) => (answer = resolve));
  await page.route(url, async (route) => {
    await isAnswered;
    // The browser may have given up the request.
    await route.fallback().catch(() => {});
  });
  return answer;
}

const preparing = (page: Page) => page.getByRole("dialog", { name: "Preparing payment for the selected plan…" });
/** Nobody is as quick as a test: a click in the first half a second counts as the second half of a double click on "Buy". */
async function cancel(page: Page) {
  const button = preparing(page).getByRole("button", { name: "Cancel" });
  await button.waitFor();
  await page.waitForTimeout(600);
  await button.click();
}

test("the account menu opens the prices and orders nothing", async ({ page }) => {
  const orders = await replacePayments(page, { account: person });
  await page.goto("/about");
  await page.getByLabel("Account", { exact: true }).click();
  await page.getByRole("button", { name: "Buy tokens" }).click();
  await expect(plans(page).first()).toBeVisible();
  expect(orders).toEqual([]);
});

test("nothing is ordered without the agreement to the terms", async ({ page }) => {
  const orders = await replacePayments(page, { account: person });
  for (const path of ["/pricing", "/ru/pricing"]) {
    await page.goto(path);
    await expect(agreement(page)).not.toBeChecked();
    await buy(page).click();
    await expect(agreement(page)).toBeFocused();
    await expect(preparing(page)).toHaveCount(0);
    // The browser says it in the language of the page, not in its own.
    const message = await agreement(page).evaluate((box: HTMLInputElement) => box.validationMessage);
    expect(/[а-я]/i.test(message)).toBe(path.startsWith("/ru"));
  }
  expect(orders).toHaveLength(0);
  await agreeAndBuy(page);
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
});

test("the pricing page leads to the card without showing the prices again", async ({ page }) => {
  await replacePayments(page, { account: person });
  const answer = await holdAnswer(page, "**/api/billing/orders");
  await page.goto("/pricing");
  await agreeAndBuy(page);
  await expect(preparing(page)).toBeVisible();
  await expect(paywall(page)).toHaveCount(0);

  await cancel(page);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(buy(page)).toBeFocused();
  answer();
  await agreeAndBuy(page);
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
});

test("a click on Buy opens a window at once, and cancelling leads back to the prices", async ({ page }) => {
  const orders = await replacePayments(page, { account: person });
  const answer = await holdAnswer(page, "**/api/billing/orders");
  await page.goto("/");
  await type(page);
  await page.getByRole("button", { name: "10 left" }).click();
  await choose(page, "Start");
  await paywall(page).getByLabel("Promo code").fill("MINUS20");
  const place = await paywall(page).boundingBox();
  await agreeAndBuy(page);
  await expect(preparing(page)).not.toContainText("$");
  await expect(preparing(page)).toContainText("This usually takes a few seconds.");
  await expect(preparing(page)).toBeInViewport({ ratio: 1 });
  expect(await paywall(page).boundingBox()).toEqual(place);

  await cancel(page);
  await expect(preparing(page)).toHaveCount(0);
  await expect(buy(page)).toBeFocused();
  await expect(buy(page)).toHaveText("Subscribe");
  await expect(agreement(page)).toBeChecked();
  await expect(paywall(page).getByLabel("Promo code")).toHaveValue("MINUS20");
  expect(await paywall(page).boundingBox()).toEqual(place);

  // The answer to the cancelled order comes too late and leads nowhere.
  const isAnswered = page.waitForResponse("**/api/billing/orders");
  answer();
  await isAnswered;
  await page.waitForTimeout(500);
  await expect(paywall(page)).toBeVisible();
  await expect(page).toHaveURL(/\/$/);

  await choose(page, "Studio");
  await agreeAndBuy(page);
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
  expect(orders.map(({ packageId }) => packageId)).toEqual(["start-year", "studio-year"]);
});

test("the payment page does not open any more when the person cancels at the last moment", async ({ page }) => {
  await replacePayments(page, { account: person });
  const answer = await holdAnswer(page, "https://pay.test/card");
  await page.goto("/");
  await type(page);
  await page.getByRole("button", { name: "10 left" }).click();
  const isLeaving = page.waitForRequest("https://pay.test/card");
  await agreeAndBuy(page);
  await isLeaving;
  // Playwright looks at the page only after the next one has opened, but keys work.
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  answer();
  await page.waitForTimeout(700);
  await expect(preparing(page)).toHaveCount(0);
  await expect(paywall(page)).toBeVisible();
  await expect(page).toHaveURL(/\/$/);

  // What was kept for the way back is not needed any more.
  expect(await page.evaluate(() => sessionStorage.getItem("unfinished"))).toBeNull();
});

test("a double click on Buy does not cancel the payment", async ({ page }) => {
  await replacePayments(page, { account: person });
  const answer = await holdAnswer(page, "**/api/billing/orders");
  await page.goto("/");
  await page.getByRole("button", { name: "10 left" }).click();
  await agreeAndBuy(page);
  const button = (await preparing(page).getByRole("button", { name: "Cancel" }).boundingBox())!;
  await cancel(page);
  // Now the button to buy is where the button to cancel is going to appear.
  await buy(page).evaluate((buy, { x, y, width }) => {
    Object.assign(buy.style, { position: "fixed", left: `${x}px`, top: `${y}px`, width: `${width}px`, zIndex: 1 });
  }, button);
  await page.mouse.dblclick(button.x + button.width / 2, button.y + button.height / 2);
  await page.waitForTimeout(500);
  await expect(preparing(page)).toBeVisible();
  answer();
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
});

test("holding Enter orders once and does not cancel the payment", async ({ page }) => {
  const orders = await replacePayments(page, { account: person });
  const answer = await holdAnswer(page, "**/api/billing/orders");
  let sent = 0;
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().endsWith("/api/billing/orders")) sent++;
  });
  await page.goto("/");
  await page.getByRole("button", { name: "10 left" }).click();
  await agreement(page).check();
  for (const start of [buy(page), paywall(page).getByLabel("Promo code")]) {
    sent = 0;
    await start.focus();
    // Without letting go the key repeats itself.
    for (let press = 0; press < 8; press++) await page.keyboard.down("Enter");
    await page.keyboard.up("Enter");
    await expect(preparing(page)).toBeVisible();
    expect(sent).toBe(1);

    await page.keyboard.press("Enter");
    // Not only closed, but gone: the next press must not come before the page knows about it.
    await expect(page.locator("dialog")).toHaveCount(1);
  }
  await agreeAndBuy(page);
  answer();
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
  expect(orders.at(-1)).toEqual({ packageId: "studio-year", returnPath: "/", locale: "en", termsVersion: LEGAL_VERSION, agreement: expect.any(String) });
});

test("an order that has failed can be repeated without choosing again", async ({ page }) => {
  const orders = await replacePayments(page, { account: person });
  await page.route("**/api/billing/orders", (route) => route.fulfill({ status: 503, json: { code: "service_unavailable" } }), { times: 1 });
  await page.goto("/pricing");
  await agreeAndBuy(page);
  await expect(paywall(page).getByRole("alert")).toBeVisible();
  await expect(paywall(page)).not.toContainText("$");
  await paywall(page).getByRole("button", { name: "Subscribe" }).click();
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
  expect(orders).toEqual([{ packageId: "studio-year", returnPath: "/app", locale: "en", termsVersion: LEGAL_VERSION, agreement: expect.any(String) }]);
});

test("an email address the payment system refuses can be replaced", async ({ page }) => {
  const orders = await replacePayments(page, { account: person });
  await page.route("**/api/billing/orders", (route) =>
    route.request().postDataJSON().email ? route.fallback() : route.fulfill({ status: 400, json: { code: "email_refused" } }),
  );
  await page.goto("/pricing");
  await agreeAndBuy(page);
  await expect(paywall(page).getByRole("alert")).toHaveText("This email address cannot be used for the payment. Enter another one.");
  const email = paywall(page).getByLabel("Email for the receipt");
  await expect(email).toHaveValue("maria@example.com");
  await email.fill("other@example.com");
  await paywall(page).getByRole("button", { name: "Subscribe" }).click();
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
  expect(orders).toEqual([{ packageId: "studio-year", returnPath: "/app", locale: "en", termsVersion: LEGAL_VERSION, agreement: expect.any(String), email: "other@example.com" }]);
});

for (const outcome of ["refused", "canceled"] as const) {
  test(`a ${outcome} payment is reported and can be repeated`, async ({ page }) => {
    await replacePayments(page, { account: person, outcome });
    await page.goto("/pricing");
    await agreeAndBuy(page);
    await comeBack(page);
    await expect(notice(page)).toContainText("The payment was not completed.");
    await expect(page).toHaveURL(/\/app$/);
    await notice(page).getByRole("button", { name: "Buy tokens" }).click();
    await expect(paywall(page).getByRole("button", { name: "Subscribe" })).toBeEnabled();
  });
}

test("a made-up order gives nothing", async ({ page }) => {
  await replacePayments(page, { account: person });
  await page.route("**/api/billing/orders/2", (route) => route.fulfill({ status: 404, json: { code: "not_found" } }));
  await page.goto("/app?order=2&status=success");
  await expect(page).toHaveURL(/\/app$/);
  await expect(page.getByRole("button", { name: "10 left" })).toBeVisible();
  await expect(notice(page)).toHaveCount(0);
});

test("an order cannot be created without signing in", async ({ request }) => {
  await request.post("/api/session");
  const response = await request.post("/api/billing/orders", { data: { packageId: "payg", returnPath: "/app" } });
  expect(response.status()).toBe(401);
  expect((await response.json()).code).toBe("sign_in_required");
  await request.delete("/api/session/account");
});

test("a year is cheaper, and the button says only what it does", async ({ page }) => {
  const orders = await replacePayments(page, { account: person });
  await page.goto("/pricing");
  const studio = plans(page).filter({ hasText: "Studio" });
  await expect(studio).toContainText("$27.99 / month");
  await expect(studio).not.toContainText("$335.92");
  await expect(page.getByRole("radiogroup")).toContainText("-30%");
  await expect(buy(page)).toHaveText("Subscribe");
  await expect(page.getByText("unused ones do not carry over")).toBeVisible();

  await page.getByRole("radiogroup").getByText("Monthly").click();
  await expect(studio).toContainText("$39.99 / month");
  await expect(studio).toContainText("700,000 tokens a month");
  await expect(plans(page).filter({ hasText: "Pay as You Go" })).toContainText("$69.99");
  await choose(page, "Pay as You Go");
  await expect(buy(page)).toHaveText("Buy");
  await choose(page, "Start");
  await expect(buy(page)).toHaveText("Subscribe");
  await agreeAndBuy(page);
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
  expect(orders).toEqual([{ packageId: "start-month", returnPath: "/app", locale: "en", termsVersion: LEGAL_VERSION, agreement: expect.any(String) }]);
});

test("a promo code is sent with the order and can be corrected", async ({ page }) => {
  const orders = await replacePayments(page, { account: person });
  await page.route("**/api/billing/orders", (route) =>
    route.request().postDataJSON().promoCode === "OLD"
      ? route.fulfill({ status: 400, json: { code: "promo_refused" } })
      : route.fallback(),
  );
  await page.goto("/");
  await page.getByRole("button", { name: "10 left" }).click();
  const promo = paywall(page).getByLabel("Promo code");
  await promo.fill("OLD");
  await choose(page, "Pay as You Go");
  await expect(paywall(page).getByRole("alert")).toHaveText("Promo codes do not work for this plan.");
  await expect(buy(page)).toBeDisabled();

  await choose(page, "Studio");
  await agreeAndBuy(page);
  await expect(paywall(page).getByRole("alert")).toContainText("This promo code does not exist");
  await expect(promo).toHaveValue("OLD");
  await promo.fill("MINUS20");
  await agreeAndBuy(page);
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
  expect(orders).toEqual([{ packageId: "studio-year", promoCode: "MINUS20", returnPath: "/", locale: "en", termsVersion: LEGAL_VERSION, agreement: expect.any(String) }]);
});

test("a subscription is shown in the account and can be canceled", async ({ page }) => {
  await replacePayments(page, { account: person });
  let isCanceled = false;
  const subscription = { packageId: "studio-month", monthlyTokens: 700_000, tokensLeft: 5, refillsAt: null, paidUntil: "2027-01-24T12:00:00Z" };
  await page.route("**/api/session", (route) => route.fulfill({ json: { ...person, subscription: { ...subscription, isCanceled } } }));
  await page.route("**/api/billing/subscription", (route) => {
    expect(route.request().method()).toBe("DELETE");
    isCanceled = true;
    return route.fulfill({ status: 204 });
  });
  await page.goto("/pricing");
  await page.getByLabel("Account", { exact: true }).click();
  await expect(page.getByText("Renews on Jan 24, 2027")).toBeVisible();
  await page.getByRole("link", { name: "Manage subscription" }).click();
  await expect(page.getByRole("heading", { name: "Subscription management" })).toBeVisible();

  page.once("dialog", (dialog) => void dialog.dismiss());
  await page.getByRole("button", { name: "Cancel subscription" }).click();
  expect(isCanceled).toBe(false);
  page.once("dialog", (dialog) => void dialog.accept());
  await page.getByRole("button", { name: "Cancel subscription" }).click();
  await expect(page.getByRole("main").getByText("Works until Jan 24, 2027")).toBeVisible();
  await expect(page.getByRole("button", { name: "Cancel subscription" })).toHaveCount(0);
});

test("the buyer withdraws from a contract in the account", async ({ page }) => {
  const orders = await replacePayments(page, { account: person });
  await page.goto("/ru/pricing");
  await agreeAndBuy(page);
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
  // What the person has seen, in their language and without the markup of the links.
  expect(orders.at(-1)!.agreement).toMatch(/^Прошу сразу предоставить цифровой контент\..* политику возврата\.$/);

  const purchase = { id: "01a2c19a-6a21-751a-a7bf-a3c9af06e8f5", packageId: "studio-month", tokens: 700_000, months: 1, paidAt: "2026-12-28T12:00:00Z" };
  const sent: object[] = [];
  let isBroken = true;
  await page.route("**/api/billing/orders", (route) =>
    route.fulfill({ json: [{ ...purchase, withdrawnAt: sent.length ? "2026-12-29T12:00:00Z" : null }] }),
  );
  await page.route(`**/api/billing/orders/${purchase.id}/withdrawal`, (route) => {
    if (isBroken) return route.fulfill({ status: 503, json: { code: "service_unavailable" } });
    sent.push(route.request().postDataJSON());
    return route.fulfill({ status: 204 });
  });
  await page.goto("/account/subscriptions");
  await page.getByRole("button", { name: "Withdraw from contract here" }).click();
  const window = page.getByRole("dialog", { name: "Withdraw from contract here" });
  await expect(window).toContainText("Studio, Dec 28, 2026");
  await expect(window).toContainText(purchase.id);
  await window.getByLabel("Full name").fill("Maria Test");
  await expect(window.getByLabel("Email for the answer")).toHaveValue("maria@example.com");
  await window.getByRole("button", { name: "Confirm withdrawal" }).click();
  await expect(window.getByRole("alert")).toContainText("temporarily unavailable");
  isBroken = false;
  await window.getByRole("button", { name: "Confirm withdrawal" }).click();
  await expect(page.getByText("Withdrawal received on Dec 29, 2026. A confirmation will come by email.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Withdraw from contract here" })).toHaveCount(0);
  expect(sent).toEqual([{ name: "Maria Test", email: "maria@example.com" }]);
});

test("the pricing page says what comes with every plan", async ({ page }) => {
  await replacePayments(page);
  await page.goto("/pricing");
  const free = page.locator("main div").filter({ has: page.getByRole("heading", { name: "To try" }) }).last();
  await expect(free.getByRole("listitem")).toHaveText([
    "Voice cloning", "Ready voices", "30 languages, translation into 27", "Download as MP3",
    "Your own voices: 2", "Projects: 3", "Simultaneous recordings: 1",
  ]);
  const paid = (voices: number, projects: number, recordings: number, trainings: number) => [
    "Everything in Free", `Your own voices: ${voices}`, `Projects: ${projects}`, `Simultaneous recordings: ${recordings}`,
    "Voicing several texts at once",
    "REST API · MCP", `Voice trainings per 30 days: ${trainings}`,
  ];
  const featuresOf = (plan: string) => page.locator(`label:has(input[value=${plan}])`).getByRole("listitem");
  await expect(featuresOf("start")).toHaveText(paid(10, 20, 2, 1));
  await expect(featuresOf("studio")).toHaveText(paid(20, 100, 3, 3));
  await expect(featuresOf("payg")).toHaveText(paid(20, 100, 3, 3));
});

test("the window with the plans says how many voices can be trained", async ({ page }) => {
  await replacePayments(page, { account: person });
  await page.goto("/about");
  await page.getByLabel("Account", { exact: true }).click();
  await page.getByRole("button", { name: "Buy tokens" }).click();
  await expect(paywall(page).getByText("Voice trainings per 30 days: 1")).toHaveCount(1);
  await expect(paywall(page).getByText("Voice trainings per 30 days: 3")).toHaveCount(2);
});
