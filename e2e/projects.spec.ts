import { expect, test, type Page } from "@playwright/test";

type Project = { id: string; name: string; isDefault: boolean };
type Order = { textIds: string[]; voiceId: string; language: string | null; allowExternal: boolean };

/** The person has already signed in, and everything that belongs to them is replaced. Voices are real. */
async function replaceAccount(page: Page) {
  const projects: Project[] = [{ id: "default", name: "Default", isDefault: true }];
  const texts = ["First", "Second", "Third", "Fourth"].map((text) => ({ id: text, text, createdAt: new Date().toISOString() }));
  const orders: Order[] = [];
  const remove = (ids: string[]) => ids.forEach((id) => texts.splice(texts.findIndex((text) => text.id === id), 1));

  await page.route("**/api/session", (route) =>
    route.fulfill({
      json: { isGuest: false, email: "maria@example.com", displayName: "Maria", balance: 3000, maxCharacters: 5000, isAdmin: false },
    }),
  );
  await page.route("**/api/projects", (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: projects });
    const project = { ...projects[0], id: "new", isDefault: false, name: route.request().postDataJSON().name };
    projects.push(project);
    return route.fulfill({ json: project });
  });
  await page.route("**/api/projects/*", (route) => {
    const index = projects.findIndex(({ id }) => route.request().url().endsWith(`/${id}`));
    if (route.request().method() === "DELETE") {
      projects.splice(index, 1);
      return route.fulfill({ status: 204 });
    }
    Object.assign(projects[index], route.request().postDataJSON());
    return route.fulfill({ json: projects[index] });
  });
  await page.route("**/api/projects/default/texts", (route) => route.fulfill({ json: texts }));
  await page.route("**/api/projects/new/texts", (route) => route.fulfill({ json: [] }));
  await page.route("**/api/projects/default/texts/*", (route) => {
    const request = route.request();
    const action = request.url().split("/").at(-1)!;
    if (action === "merge") {
      const [first, ...others] = texts.filter(({ id }) => request.postDataJSON().textIds.includes(id));
      first.text = [first, ...others].map(({ text }) => text).join("\n\n");
      remove(others.map(({ id }) => id));
      return route.fulfill({ json: first });
    }
    if (action === "voice") {
      orders.push(request.postDataJSON());
      remove(request.postDataJSON().textIds);
      return route.fulfill({ json: [] });
    }
    if (request.method() === "DELETE") {
      remove([action]);
      return route.fulfill({ status: 204 });
    }
    const changed = texts.find(({ id }) => id === action)!;
    changed.text = request.postDataJSON().text;
    return route.fulfill({ json: changed });
  });
  await page.route(/\/api\/speech(\?|$)/, (route) => route.fulfill({ json: { items: [], total: 0 } }));
  return { orders };
}

test("projects are created, renamed and deleted", async ({ page, isMobile }) => {
  await replaceAccount(page);
  page.on("dialog", (confirmation) => confirmation.accept());
  await page.goto("/app");
  await expect(page.getByRole("heading", { name: "Default" })).toBeVisible();
  // On a narrow screen everything about projects is inside the menu.
  const openMenu = async () => {
    if (isMobile) await page.locator('main summary[aria-label^="Project:"]').click();
  };
  const action = (name: string) =>
    page.getByRole("button", { name: new RegExp(`^${name}`) }).filter({ visible: true });
  await expect(action("New project")).toHaveCount(isMobile ? 0 : 1);

  await openMenu();
  await expect(action("Delete project")).toHaveCount(0);
  await action("New project").click();
  await page.getByLabel("Project name").fill("Podcast");
  await page.getByRole("button", { name: "Create", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Podcast" })).toBeVisible();

  await openMenu();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  await action("Rename").click();
  await page.getByLabel("Project name").fill("Lectures");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Lectures" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Lectures" })).toBeVisible();
  await openMenu();
  await action("Delete project").click();
  await expect(page.getByRole("heading", { name: "Default" })).toBeVisible();
});

test("saved texts are edited, deleted, merged and then voiced", async ({ page }) => {
  const { orders } = await replaceAccount(page);
  await page.goto("/app");
  const saved = page.getByRole("region", { name: "Saved texts" });
  await expect(saved.getByRole("listitem")).toHaveText(["First", "Second", "Third", "Fourth"]);
  await expect(saved.getByRole("button", { name: "Voice all" })).toBeDisabled();
  await page.getByRole("radio").first().check({ force: true });
  await expect(saved.getByRole("button", { name: "Voice all" })).toBeEnabled();

  await saved.getByRole("listitem").nth(3).getByRole("button", { name: "Delete the text" }).click();
  await expect(saved.getByRole("listitem")).toHaveCount(3);

  await saved.getByRole("listitem").nth(1).getByRole("button", { name: "Edit the text" }).click();
  await saved.getByRole("textbox").fill("Changed");
  await expect(saved.getByRole("button", { name: "Voice all" })).toBeDisabled();
  await saved.getByRole("button", { name: "Save" }).click();

  await saved.getByRole("checkbox", { name: "First" }).check();
  await expect(saved.getByRole("button", { name: "Merge" })).toBeHidden();
  await saved.getByRole("checkbox", { name: "Changed" }).check();
  await expect(saved.getByRole("button", { name: "Voice selected (2)" })).toBeVisible();
  await saved.getByRole("button", { name: "Merge" }).click();
  await expect(saved.getByRole("listitem")).toHaveText([/First\s+Changed/, "Third"]);
  expect(orders).toEqual([]);

  await saved.getByRole("button", { name: "Voice all" }).click();
  await expect(saved).toBeHidden();
  expect(orders).toMatchObject([{ textIds: ["First", "Third"], language: null, allowExternal: false }]);
});

test("only selected texts are voiced", async ({ page }) => {
  const { orders } = await replaceAccount(page);
  await page.goto("/app");
  await page.getByRole("radio").first().check({ force: true });
  await page.getByRole("checkbox", { name: "Second" }).check();
  await page.getByRole("button", { name: "Voice selected (1)" }).click();
  await expect(page.getByRole("region", { name: "Saved texts" }).getByRole("listitem")).toHaveText(["First", "Third", "Fourth"]);
  expect(orders).toMatchObject([{ textIds: ["Second"] }]);
});

test("the home page leads to the app, which asks to sign in", async ({ page }) => {
  await page.goto("/ru");
  await page.locator("main").getByRole("link", { name: "Открыть приложение" }).click();
  await expect(page).toHaveURL(/\/ru\/app$/);
  await expect(page.getByText("Войдите, чтобы хранить тексты и записи в проектах.")).toBeVisible();
});
