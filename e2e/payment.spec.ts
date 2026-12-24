import { expect, test, type Page } from "@playwright/test";

const person = { isGuest: false, email: "maria@example.com", displayName: "Maria", balance: 10, maxCharacters: 5000, isAdmin: false };
const packages = [
  { id: "start", tokens: 50_000, price: 5, currency: "USD" },
  { id: "creator", tokens: 200_000, price: 15, currency: "USD" },
  { id: "studio", tokens: 1_000_000, price: 59, currency: "USD" },
];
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
  const voice = page.getByRole("radio").nth(1);
  await voice.check({ force: true });
  const nameOfChosen = () => page.getByRole("radio", { checked: true }).evaluate((radio) => radio.closest("label")!.textContent);
  const voiceName = await nameOfChosen();
  await page.getByLabel("Speak in").selectOption("de");

  await page.getByRole("button", { name: "Generate speech" }).click();
  await expect(paywall(page)).toContainText("Tokens do not expire");
  await expect(paywall(page).getByRole("listitem").filter({ hasText: "Best value" })).toContainText("$59");
  await paywall(page).getByRole("button", { name: /Buy.*Creator/ }).click();
  await comeBack(page);

  await expect(notice(page)).toContainText("Checking the payment");
  await expect(notice(page)).toContainText("200,000 tokens");
  await expect(notice(page)).toContainText("the tokens are on your account");
  await expect(page.getByRole("button", { name: "200,010 left" })).toBeVisible();
  await expect(page).toHaveURL(/\/app\?project=book$/);
  await expect(page.getByRole("textbox", { name: "Text", exact: true })).toHaveValue(TEXT);
  await expect.poll(nameOfChosen).toBe(voiceName);
  await expect(page.getByLabel("Speak in")).toHaveValue("de");
  await expect(page.getByRole("button", { name: "Generate speech" })).toBeEnabled();
  expect(orders).toEqual([{ packageId: "creator", returnPath: "/app?project=book", locale: "en" }]);
});

test("a package chosen before the scripts have loaded is not forgotten", async ({ page }) => {
  await replacePayments(page);
  let release = () => {};
  const isReleased = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/_next/static/**/*.js", async (route) => {
    await isReleased;
    await route.continue();
  });
  await page.goto("/pricing", { waitUntil: "commit" });
  await page.getByRole("button", { name: /Buy.*Creator/ }).click();
  release();
  await expect(page.getByRole("dialog", { name: "Sign in to buy tokens" })).toBeVisible();
  await expect(page).toHaveURL(/\/pricing$/);
});

test("a visitor signs in inside the window and gets to the card without choosing again", async ({ page }) => {
  const orders = await replacePayments(page);
  await page.goto("/ru/pricing");
  await page.getByRole("button", { name: /Купить.*Старт/ }).click();
  const signIn = page.getByRole("dialog", { name: "Войдите, чтобы купить токены" });
  await expect(signIn).toBeVisible();
  expect(orders).toEqual([]);

  await signIn.getByRole("button", { name: "Google" }).click();
  await comeBack(page);
  await expect(page).toHaveURL(/\/ru\/app/);
  await expect(notice(page).or(page.getByText("Готово, токены на вашем счёте."))).toBeVisible();
  await expect(page.getByText("Готово, токены на вашем счёте.")).toBeVisible();
  await expect(page).toHaveURL(/\/ru\/app$/);
  expect(orders).toEqual([{ packageId: "start", returnPath: "/ru/app", locale: "ru" }]);
});

test("the home page gives the text back", async ({ page }) => {
  await replacePayments(page, { account: person });
  await page.goto("/");
  await type(page);
  await page.getByRole("button", { name: "10 left" }).click();
  await paywall(page).getByRole("button", { name: /Buy.*Studio/ }).click();
  await comeBack(page);
  await expect(notice(page)).toContainText("1,000,000 tokens");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("textbox", { name: "Text" })).toHaveValue(TEXT);

  // It is given back once.
  await page.reload();
  await expect(page.getByRole("radio").first()).toBeAttached();
  await expect(page.getByRole("textbox", { name: "Text" })).toHaveValue("");
});

test("an account without an email address is asked for one", async ({ page }) => {
  const orders = await replacePayments(page, { account: { isGuest: false, email: null, displayName: "Maria", balance: 10 } });
  await page.goto("/pricing");
  await page.getByRole("button", { name: /Buy.*Creator/ }).click();
  const email = paywall(page).getByLabel("Email for the receipt");
  await email.fill("maria@example");
  await paywall(page).getByRole("button", { name: "Buy" }).click();
  await expect(paywall(page).getByRole("alert")).toHaveText("Enter a correct email address.");
  expect(orders).toEqual([]);

  await expect(email).toHaveValue("maria@example");
  await email.fill("maria@example.com");
  const answer = await holdAnswer(page, "**/api/billing/orders");
  await paywall(page).getByRole("button", { name: "Buy" }).click();
  await expect(preparing(page)).toContainText("Creator · 200,000 tokens · $15");

  await cancel(page);
  await expect(email).toHaveValue("maria@example.com");
  answer();
  await paywall(page).getByRole("button", { name: "Buy" }).click();
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
  expect(orders.at(-1)).toEqual({ packageId: "creator", returnPath: "/app", locale: "en", email: "maria@example.com" });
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
const cancel = (page: Page) => preparing(page).getByRole("button", { name: "Cancel" }).click();

test("the pricing page leads to the card without showing the prices again", async ({ page }) => {
  await replacePayments(page, { account: person });
  const answer = await holdAnswer(page, "**/api/billing/orders");
  await page.goto("/pricing");
  const buy = page.getByRole("button", { name: /Buy.*Creator/ });
  await buy.click();
  await expect(preparing(page)).toContainText("Creator · 200,000 tokens · $15");
  await expect(paywall(page)).toHaveCount(0);

  await cancel(page);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(buy).toBeFocused();
  answer();
  await buy.click();
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
});

test("a click on Buy opens a window at once, and cancelling leads back to the prices", async ({ page }) => {
  const orders = await replacePayments(page, { account: person });
  const answer = await holdAnswer(page, "**/api/billing/orders");
  await page.goto("/");
  await type(page);
  await page.getByRole("button", { name: "10 left" }).click();
  const buy = paywall(page).getByRole("button", { name: /Buy.*Start/ });
  await expect(buy).toBeVisible();
  const place = await paywall(page).boundingBox();
  await buy.click();
  await expect(preparing(page)).toContainText("Start · 50,000 tokens · $5");
  await expect(preparing(page)).toContainText("This usually takes a few seconds.");
  await expect(preparing(page)).toBeInViewport({ ratio: 1 });
  expect(await paywall(page).boundingBox()).toEqual(place);

  await cancel(page);
  await expect(preparing(page)).toHaveCount(0);
  await expect(buy).toBeFocused();
  expect(await paywall(page).boundingBox()).toEqual(place);

  // The answer to the cancelled order comes too late and leads nowhere.
  const isAnswered = page.waitForResponse("**/api/billing/orders");
  answer();
  await isAnswered;
  await page.waitForTimeout(500);
  await expect(paywall(page)).toBeVisible();
  await expect(page).toHaveURL(/\/$/);

  await paywall(page).getByRole("button", { name: /Buy.*Creator/ }).click();
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
  expect(orders.map(({ packageId }) => packageId)).toEqual(["start", "creator"]);
});

test("the payment page does not open any more when the person cancels at the last moment", async ({ page }) => {
  await replacePayments(page, { account: person });
  const answer = await holdAnswer(page, "https://pay.test/card");
  await page.goto("/");
  await type(page);
  await page.getByRole("button", { name: "10 left" }).click();
  const isLeaving = page.waitForRequest("https://pay.test/card");
  await paywall(page).getByRole("button", { name: /Buy.*Start/ }).click();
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
  await paywall(page).getByRole("button", { name: /Buy.*Start/ }).click();
  const button = (await preparing(page).getByRole("button", { name: "Cancel" }).boundingBox())!;
  await cancel(page);
  // Now one of the prices is where the button to cancel is going to appear.
  await paywall(page).getByRole("button", { name: /Buy.*Creator/ }).evaluate((buy, { x, y, width }) => {
    Object.assign(buy.style, { position: "fixed", left: `${x}px`, top: `${y}px`, width: `${width}px`, zIndex: 1 });
  }, button);
  await page.mouse.dblclick(button.x + button.width / 2, button.y + button.height / 2);
  await page.waitForTimeout(500);
  await expect(preparing(page)).toContainText("Creator");
  answer();
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
});

test("an order that has failed can be repeated without choosing again", async ({ page }) => {
  const orders = await replacePayments(page, { account: person });
  await page.route("**/api/billing/orders", (route) => route.fulfill({ status: 503, json: { code: "service_unavailable" } }), { times: 1 });
  await page.goto("/pricing");
  await page.getByRole("button", { name: /Buy.*Creator/ }).click();
  await expect(paywall(page).getByRole("alert")).toBeVisible();
  await expect(paywall(page)).not.toContainText("$");
  await paywall(page).getByRole("button", { name: "Buy" }).click();
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
  expect(orders).toEqual([{ packageId: "creator", returnPath: "/app", locale: "en" }]);
});

test("an email address the payment system refuses can be replaced", async ({ page }) => {
  const orders = await replacePayments(page, { account: person });
  await page.route("**/api/billing/orders", (route) =>
    route.request().postDataJSON().email ? route.fallback() : route.fulfill({ status: 400, json: { code: "email_refused" } }),
  );
  await page.goto("/pricing");
  await page.getByRole("button", { name: /Buy.*Start/ }).click();
  await expect(paywall(page).getByRole("alert")).toHaveText("This email address cannot be used for the payment. Enter another one.");
  const email = paywall(page).getByLabel("Email for the receipt");
  await expect(email).toHaveValue("maria@example.com");
  await email.fill("other@example.com");
  await paywall(page).getByRole("button", { name: "Buy" }).click();
  await expect(page.getByRole("heading", { name: "Card" })).toBeVisible();
  expect(orders).toEqual([{ packageId: "start", returnPath: "/app", locale: "en", email: "other@example.com" }]);
});

for (const outcome of ["refused", "canceled"] as const) {
  test(`a ${outcome} payment is reported and can be repeated`, async ({ page }) => {
    await replacePayments(page, { account: person, outcome });
    await page.goto("/pricing");
    await page.getByRole("button", { name: /Buy.*Start/ }).click();
    await comeBack(page);
    await expect(notice(page)).toContainText("The payment was not completed.");
    await expect(page).toHaveURL(/\/app$/);
    await notice(page).getByRole("button", { name: "Buy tokens" }).click();
    await expect(paywall(page).getByRole("button", { name: /Buy.*Start/ })).toBeEnabled();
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
  const response = await request.post("/api/billing/orders", { data: { packageId: "start", returnPath: "/app" } });
  expect(response.status()).toBe(401);
  expect((await response.json()).code).toBe("sign_in_required");
  await request.delete("/api/session/account");
});
