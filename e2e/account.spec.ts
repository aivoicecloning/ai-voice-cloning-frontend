import { expect, test, type Page } from "@playwright/test";

const person = { isGuest: false, email: "maria@example.com", displayName: "Maria", balance: 3000, maxCharacters: 5000, isAdmin: false };
const guest = { ...person, isGuest: true, email: null, displayName: null, balance: 0 };

/** The account and its projects are replaced. Signing out and deleting the account end the session. */
async function replaceAccount(page: Page, account: object, deletionStatus = 204) {
  let session: object | undefined = account;
  const removals: string[] = [];
  await page.route(/\/api\/session(\/account)?$/, (route) => {
    if (route.request().method() === "GET") return route.fulfill(session ? { json: session } : { status: 204 });
    if (route.request().url().endsWith("/account") && deletionStatus !== 204) return route.fulfill({ status: deletionStatus });
    removals.push(new URL(route.request().url()).pathname);
    session = undefined;
    return route.fulfill({ status: 204 });
  });
  await page.route("**/api/projects", (route) =>
    route.fulfill({ json: session ? [{ id: "default", name: "Default", isDefault: true }] : [] }),
  );
  await page.route(/\/api\/projects\/default\/texts\?/, (route) =>
    route.fulfill({ json: [{ id: "1", name: null, text: "A private text", recordings: [], createdAt: new Date().toISOString() }] }),
  );
  await page.route(/\/api\/speech(\?|$)/, (route) => route.fulfill({ json: { items: [], total: 0 } }));
  return removals;
}

const accountMenu = (page: Page) => page.locator("header details").filter({ has: page.locator("summary[title=Account]") });
const deleteButton = (page: Page) => page.getByRole("button", { name: "Delete account and data" });

test("the account is deleted in the settings and not in the menu", async ({ page }) => {
  const removals = await replaceAccount(page, person);
  await page.goto("/about");
  await accountMenu(page).locator("summary").click();
  await expect(accountMenu(page).getByRole("button", { name: "Sign out" })).toBeVisible();
  await expect(deleteButton(page)).toHaveCount(0);

  await accountMenu(page).getByRole("link", { name: "Account settings" }).click();
  await expect(page.getByRole("heading", { name: "Account settings" })).toBeVisible();
  page.once("dialog", (dialog) => dialog.dismiss());
  await deleteButton(page).click();
  expect(removals).toEqual([]);

  page.once("dialog", (dialog) => dialog.accept());
  await deleteButton(page).click();
  await expect(deleteButton(page)).toHaveCount(0);
  expect(removals).toEqual(["/api/session/account"]);
});

test("the permission for a partner service is saved in the account", async ({ page }) => {
  let session = { ...person, allowExternal: false };
  await replaceAccount(page, session);
  await page.route(/\/api\/session$/, (route) => route.fulfill({ json: session }));
  await page.route("**/api/session/external-consent", (route) => {
    expect(route.request().method()).toBe("PUT");
    session = { ...session, allowExternal: route.request().postDataJSON().isAllowed };
    return route.fulfill({ json: session });
  });
  const consent = accountMenu(page).getByRole("checkbox", { name: "partner service" });
  const open = async () => {
    await page.goto("/about");
    await accountMenu(page).locator("summary").click();
  };
  await open();
  await expect(consent).not.toBeChecked();
  await consent.click();
  await expect(consent).toBeChecked();
  await expect(consent).toBeEnabled();
  await open();
  await expect(consent).toBeChecked();
  await consent.click();
  await expect(consent).not.toBeChecked();
});

test("a failed deletion is reported", async ({ page }) => {
  await replaceAccount(page, person, 500);
  await page.goto("/settings");
  page.once("dialog", (dialog) => dialog.accept());
  await deleteButton(page).click();
  await expect(page.getByRole("main").getByRole("alert")).toBeVisible();
  await expect(deleteButton(page)).toBeEnabled();
});

test("a guest can delete the data but has nothing to sign out of", async ({ page }) => {
  await replaceAccount(page, guest);
  await page.goto("/settings");
  await expect(deleteButton(page)).toBeVisible();
  await accountMenu(page).locator("summary").click();
  await expect(accountMenu(page).getByRole("link", { name: "Account settings" })).toBeVisible();
  await expect(accountMenu(page).getByRole("button", { name: "Sign out" })).toHaveCount(0);
});

test("the menu does not offer to sign in until it is known who the person is", async ({ page }) => {
  await replaceAccount(page, person);
  let answer = () => {};
  const isAsked = new Promise<void>((resolve) => (answer = resolve));
  await page.route(/\/api\/session$/, async (route) => {
    await isAsked;
    await route.fallback();
  });
  await page.goto("/about");
  await accountMenu(page).locator("summary").click();
  await expect(accountMenu(page)).toHaveAttribute("open");
  await expect(page.getByText("You are not signed in")).toHaveCount(0);
  answer();
  await expect(accountMenu(page).getByRole("button", { name: "Sign out" })).toBeVisible();
  await expect(page.getByText("You are not signed in")).toHaveCount(0);

  await accountMenu(page).getByRole("button", { name: "Sign out" }).click();
  await expect(accountMenu(page).getByText("You are not signed in")).toBeVisible();
});

// Telegram does not give an email address.
for (const [method, account] of Object.entries({ Google: person, Telegram: { ...person, email: null } })) {
  test(`signing out of a ${method} account hides its projects`, async ({ page }) => {
    await replaceAccount(page, account);
    await page.goto("/app");
    await expect(page.getByText("A private text")).toBeVisible();
    await accountMenu(page).locator("summary").click();
    await accountMenu(page).getByRole("button", { name: "Sign out" }).click();
    await expect(page.getByRole("heading", { name: "Please register or sign in to use the web app." })).toBeVisible();
    await expect(page.getByRole("main").getByRole("button", { name: "Sign in with Google" })).toBeVisible();
    await expect(page.getByText("A private text")).toHaveCount(0);
  });
}
