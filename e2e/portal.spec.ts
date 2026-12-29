import { expect, test, type Page } from "@playwright/test";

const person = { isGuest: false, email: "maria@example.com" as string | null, displayName: "Maria", balance: 300, maxCharacters: 5000, isAdmin: false };
const png = (name: string, size = 10, mimeType = "image/png") => ({ name, mimeType, buffer: Buffer.alloc(size) });

const signIn = (page: Page, account: object | null = person) =>
  page.route("**/api/session", (route) => (account ? route.fulfill({ json: account }) : route.fulfill({ status: 204 })));

test("the account menu leads to the support and the documents", async ({ page }) => {
  await signIn(page);
  await page.goto("/about");
  const account = page.locator("header summary[title=Account]");
  await account.click();
  const menu = page.locator("header details[open]");
  for (const [name, href] of [["Terms", "/terms"], ["Privacy", "/privacy"], ["Refunds", "/refund"]]) {
    await expect(menu.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
  await expect(menu.getByRole("link", { name: "Manage subscription" })).toHaveCount(0);
  await expect(menu.getByRole("link", { name: "API keys · MCP" })).toHaveAttribute("href", "/account/keys");
  await menu.getByRole("link", { name: "Contact support" }).click();
  await expect(page.getByRole("heading", { name: "Support", exact: true })).toBeVisible();
  await expect(menu).toHaveCount(0);

  await page.getByRole("complementary").getByRole("link", { name: "Subscriptions" }).click();
  await expect(page.getByText("No active subscriptions")).toBeVisible();
});

test("a message with images is sent to the support", async ({ page }) => {
  await signIn(page);
  let body = "";
  await page.route("**/api/support", (route) => {
    body = route.request().postDataBuffer()!.toString("latin1");
    return route.fulfill({ status: 204 });
  });
  await page.goto("/account/support");
  await page.getByLabel("Subject").fill("Payment");
  await page.getByLabel("Message").fill("It did not work");
  const files = page.locator("input[type=file]");
  await files.setInputFiles([png("one.png"), png("two.png")]);
  await page.getByRole("button", { name: "Remove: one.png" }).click();

  await files.setInputFiles(png("text.gif", 10, "image/gif"));
  await expect(page.getByRole("main").getByRole("alert")).toContainText("up to 5 images");
  await files.setInputFiles(png("huge.png", 10 * 1024 * 1024 + 1));
  await expect(page.getByRole("main").getByRole("alert")).toContainText("up to 5 images");
  await files.setInputFiles(Array.from({ length: 5 }, (_, index) => png(`${index}.png`)));
  await expect(page.getByRole("button", { name: /^Remove/ })).toHaveCount(1);

  // A file can also be dropped.
  const dropped = await page.evaluateHandle(() => {
    const data = new DataTransfer();
    data.items.add(new File(["x"], "dropped.webp", { type: "image/webp" }));
    return data;
  });
  await page.getByText("Drop images here").dispatchEvent("drop", { dataTransfer: dropped });
  await expect(page.getByText("dropped.webp")).toBeVisible();

  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("status").filter({ hasText: "maria@example.com" })).toBeVisible();
  for (const part of ["Payment", "It did not work", "two.png", "dropped.webp"]) expect(body).toContain(part);
  expect(body).not.toContain("one.png");
});

test("a person without an address is asked for one, and a refusal keeps the text", async ({ page }) => {
  await signIn(page, { ...person, email: null });
  await page.route("**/api/support", (route) => route.fulfill({ status: 409, json: { code: "support_limit_reached" } }));
  await page.goto("/account/support");
  await page.getByLabel("Email for the answer").fill("maria@example.com");
  await page.getByLabel("Subject").fill("Question");
  await page.getByLabel("Message").fill("Text");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("too many messages");
  await expect(page.getByLabel("Message")).toHaveValue("Text");
});

test("the personal account asks to sign in first", async ({ page }) => {
  await signIn(page, null);
  await page.goto("/account/subscriptions");
  await expect(page.getByRole("main").getByText("You are not signed in")).toBeVisible();
  await expect(page.getByRole("main").getByRole("button", { name: "Sign in with Google" })).toBeVisible();
});

test("the administrator reads the messages to the support", async ({ page }) => {
  await signIn(page, { ...person, isAdmin: true });
  await page.route("**/api/support", (route) =>
    route.fulfill({ json: [{ id: "7", email: "ivan@example.com", subject: "Payment", text: "Help", images: 2, createdAt: "2026-12-24T10:00:00Z" }] }),
  );
  await page.route("**/api/support/7/images/*", (route) => route.fulfill({ contentType: "image/png", body: "" }));
  await page.goto("/admin");
  await expect(page.getByRole("link", { name: "ivan@example.com" })).toHaveAttribute("href", "mailto:ivan@example.com?subject=Re%3A%20Payment");
  await expect(page.locator('a[href^="/api/support/7/images/"]')).toHaveCount(2);
});

test("choosing the language does not move the page", async ({ page, isMobile }) => {
  test.skip(isMobile, "the list is in the menu there");
  await page.goto("/pricing");
  await page.locator("main input[name=plan]").first().waitFor({ state: "attached" });
  await page.evaluate(() => scrollTo({ top: 190, behavior: "instant" }));
  const position = () => page.evaluate(() => Math.round(scrollY));
  const list = page.locator("header select:visible");
  await list.click();
  await page.waitForTimeout(300);
  expect(await position()).toBe(190);
  await page.keyboard.press("Escape");
  await list.selectOption("de");
  await expect(page).toHaveURL(/\/de\/pricing/);
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  await page.waitForTimeout(500);
  expect(await position()).toBe(190);
});

test("a signed-in user can create a scoped key, see it once and revoke it", async ({ page }) => {
  await signIn(page);
  const secret = "avc_" + "a".repeat(64);
  const webhookSecret = "whs_" + "b".repeat(32);
  const key = {
    id: "1",
    name: "My client",
    prefix: secret.slice(0, 12),
    canCreate: true,
    createdAt: new Date().toISOString(),
    canReadLibrary: true,
    canManage: true,
    tokenLimit: 1000,
    tokensSpent: 0,
    tokensRefunded: 0,
    orders: 0,
    lastUsedAt: null,
    webhookUrl: "https://example.com/hooks/voice",
  };
  let active = false;
  await page.route("**/api/keys", (route) => {
    if (route.request().method() === "POST") {
      expect(route.request().postDataJSON()).toEqual({
        name: key.name,
        canCreate: true,
        canReadLibrary: true,
        canManage: true,
        tokenLimit: 1000,
        webhookUrl: key.webhookUrl,
      });
      active = true;
      return route.fulfill({ json: { key, secret, webhookSecret } });
    }
    return route.fulfill({ json: active ? [key] : [] });
  });
  await page.route("**/api/keys/1", (route) => {
    expect(route.request().method()).toBe("DELETE");
    active = false;
    return route.fulfill({ status: 204 });
  });

  await page.goto("/developers");
  await page.getByRole("main").getByRole("link", { name: "API keys" }).click();
  await expect(page.getByRole("heading", { name: "API keys", exact: true })).toBeVisible();

  // Reading is always allowed, the rest is opt-in; spending controls open up with the creation scope.
  const readonly = page.getByRole("checkbox", { name: "Read only" });
  await expect(readonly).toBeChecked();
  await expect(readonly).toBeDisabled();
  const create = page.getByRole("checkbox", { name: "Create voices, speech and voice training" });
  const library = page.getByRole("checkbox", { name: "Read all projects, texts and recordings" });
  const manage = page.getByRole("checkbox", { name: "Rename, merge and delete library objects" });
  const tokenLimit = page.getByLabel("Token limit (optional)");
  const webhook = page.getByLabel("Webhook URL (optional)");
  await expect(tokenLimit).toBeDisabled();
  await expect(webhook).toBeDisabled();

  await page.getByLabel("Key name").fill("My client");
  await create.check();
  await expect(tokenLimit).toBeEnabled();
  await expect(webhook).toBeEnabled();
  await expect(library).not.toBeChecked();
  // Managing includes reading: the library box follows and is locked.
  await manage.check();
  await expect(library).toBeChecked();
  await expect(library).toBeDisabled();
  await tokenLimit.fill("1000");
  await webhook.fill(key.webhookUrl!);

  await page.getByRole("button", { name: "Create key" }).click();
  const dialog = page.getByRole("dialog", { name: /Save this key now/ });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText(secret)).toBeVisible();
  await expect(dialog.getByText(webhookSecret)).toBeVisible();
  // A refused clipboard is reported, and the next attempt works.
  await page.evaluate(() => {
    let refusals = 1;
    navigator.clipboard.writeText = async (text) => {
      if (refusals-- > 0) throw new Error("refused");
      document.documentElement.dataset.copied = text;
    };
  });
  const copy = dialog.getByRole("button", { name: "Copy" }).first();
  await copy.click();
  await expect(dialog.getByRole("alert")).toBeVisible();
  await copy.click();
  await expect(dialog.getByRole("button", { name: "Copied" })).toBeVisible();
  await expect(dialog.getByRole("alert")).toHaveCount(0);
  await expect(page.locator("html")).toHaveAttribute("data-copied", secret);
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toHaveCount(0);

  await page.reload();
  const item = page.locator("li", { hasText: "My client" });
  await expect(item).toBeVisible();
  await expect(item.getByText(`${key.prefix}…`)).toBeVisible();
  await expect(item.getByText("Create voices, speech and voice training")).toBeVisible();
  await expect(item.getByText("Rename, merge and delete library objects")).toBeVisible();
  await expect(item.getByText(/of 1,000 tokens used/)).toBeVisible();
  await expect(item.getByText("Never used")).toBeVisible();
  await expect(item.getByText(key.webhookUrl!)).toBeVisible();
  // The secret is never shown again or kept in the browser.
  expect(await page.content()).not.toContain(secret);
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain(secret);

  page.once("dialog", (confirm) => confirm.accept());
  await page.getByRole("button", { name: "Revoke" }).click();
  await expect(page.getByText("My client")).toHaveCount(0);
  expect(active).toBe(false);
});

test("a key without the creation scope spends nothing and needs no webhook", async ({ page }) => {
  await signIn(page);
  await page.route("**/api/keys", (route) => route.fulfill({ json: [] }));
  await page.goto("/account/keys");

  const create = page.getByRole("checkbox", { name: "Create voices, speech and voice training" });
  const tokenLimit = page.getByLabel("Token limit (optional)");
  const webhook = page.getByLabel("Webhook URL (optional)");
  await expect(create).not.toBeChecked();
  await expect(tokenLimit).toBeDisabled();
  await expect(webhook).toBeDisabled();

  // Unchecking the creation scope keeps the library choice but disables the spending controls again.
  await create.check();
  await expect(tokenLimit).toBeEnabled();
  await create.uncheck();
  await expect(tokenLimit).toBeDisabled();
  await expect(webhook).toBeDisabled();
});

test("without a paid plan there is an offer instead of new keys, and old keys can be revoked", async ({ page }) => {
  await signIn(page, { ...person, apiIncluded: false });
  await page.route("**/api/keys", (route) => route.fulfill({ json: [{
    id: "1", name: "Old script", prefix: "avc_12345678", createdAt: "2026-12-01T10:00:00Z", canCreate: true, canReadLibrary: false,
    canManage: false, tokenLimit: null, tokensSpent: 0, tokensRefunded: 0, orders: 0, lastUsedAt: null, webhookUrl: null,
  }] }));
  await page.goto("/account/keys");
  const main = page.getByRole("main");
  await expect(main.getByText("The REST API and MCP are available on paid plans.")).toBeVisible();
  await expect(main.getByLabel("Key name")).toHaveCount(0);
  await expect(main.getByRole("button", { name: "Revoke" })).toBeVisible();
  await main.getByRole("button", { name: "Buy tokens" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("guests cannot manage API keys", async ({ page }) => {
  await signIn(page, null);
  await page.goto("/account/keys");
  await expect(page.getByRole("main").getByRole("heading")).toBeVisible();
  await expect(page.getByLabel("Key name")).toHaveCount(0);
});
