import { expect, test, type Page } from "@playwright/test";

type Project = { id: string; name: string; isDefault: boolean };
type Order = { textIds: string[]; voiceId: string; language: string | null; allowExternal: boolean; again: boolean };
type Recording = { id: string; voiceName: string; language: string; status: string };

/** The person has already signed in, and everything that belongs to them is replaced. Voices are real. */
async function replaceAccount(page: Page) {
  const projects: Project[] = [{ id: "default", name: "Default", isDefault: true }];
  const texts = ["First", "Second", "Third", "Fourth"].map((text) => ({
    id: text,
    text,
    createdAt: new Date().toISOString(),
    recordings: [] as Recording[],
  }));
  const record = (id: string, voiceName = "Oliver") =>
    texts.find((text) => text.id === id)!.recordings.push({ id: `${id}-${voiceName}`, voiceName, language: "en", status: "completed" });
  record("First");
  record("First", "Emma");
  record("Second", "James");
  const orders: Order[] = [];
  const speech: { text: string; textId?: string }[] = [];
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
  await page.route(/\/api\/projects\/default\/texts(\?|$)/, (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: texts });
    const { text } = route.request().postDataJSON();
    const added = { id: text, text, createdAt: new Date().toISOString(), recordings: [] };
    texts.push(added);
    return route.fulfill({ json: added });
  });
  await page.route(/\/api\/projects\/new\/texts(\?|$)/, (route) => route.fulfill({ json: [] }));
  await page.route("**/api/projects/default/texts/*", (route) => {
    const request = route.request();
    const action = request.url().split("/").at(-1)!;
    if (action === "merge") {
      const [first, ...others] = texts.filter(({ id }) => request.postDataJSON().textIds.includes(id));
      first.text = [first, ...others].map(({ text }) => text).join("\n\n");
      first.recordings.push(...others.flatMap(({ recordings }) => recordings));
      remove(others.map(({ id }) => id));
      return route.fulfill({ json: first });
    }
    if (action === "voice") {
      orders.push(request.postDataJSON());
      request.postDataJSON().textIds.forEach((id: string) => record(id));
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
  const recordingLists: string[] = [];
  await page.route(/\/api\/speech(\?|$)/, (route) => {
    if (route.request().method() === "GET") {
      const { search, searchParams } = new URL(route.request().url());
      recordingLists.push(search);
      const textId = searchParams.get("textId");
      const words = searchParams.get("search") ?? "";
      const items = texts
        .filter(({ id }) => !textId || id === textId)
        .flatMap(({ text, recordings }) => recordings.map((recording) => ({ ...recording, text })))
        .filter(({ text, voiceName }) => `${text} ${voiceName}`.toLowerCase().includes(words.toLowerCase()));
      return route.fulfill({ json: { items, total: items.length } });
    }
    const order = route.request().postDataJSON();
    speech.push(order);
    const text = texts.find(({ id }) => id === order.textId) ?? texts[0];
    text.text = order.text;
    record(text.id);
    return route.fulfill({ json: { id: "made", textId: text.id, text: order.text, status: "completed" } });
  });
  return { orders, speech, recordingLists };
}

test("projects are created, renamed and deleted", async ({ page, isMobile }) => {
  await replaceAccount(page);
  page.on("dialog", (confirmation) => confirmation.accept());
  await page.goto("/app");
  await expect(page.getByRole("heading", { name: "Default" })).toBeAttached();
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
  await expect(page.getByRole("heading", { name: "Podcast" })).toBeAttached();

  await openMenu();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  await action("Rename").click();
  await page.getByLabel("Project name").fill("Lectures");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Lectures" })).toBeAttached();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Lectures" })).toBeAttached();
  await openMenu();
  await action("Delete project").click();
  await expect(page.getByRole("heading", { name: "Default" })).toBeAttached();
});

/** The list of texts with their recordings. */
const panelOf = (page: Page) => page.getByRole("navigation", { name: "Projects" });
const editorOf = (page: Page) => page.getByRole("textbox", { name: "Text", exact: true });

test("a text shows its recordings, and what was typed is not lost", async ({ page }) => {
  const { speech, recordingLists } = await replaceAccount(page);
  await page.goto("/app");
  const panel = panelOf(page);
  await expect(panel.getByRole("checkbox")).toHaveCount(4);
  await expect(panel.getByRole("button", { name: "Oliver · English" })).toHaveText("1. Oliver · English");
  await expect(panel.getByRole("button", { name: "Emma · English" })).toHaveText("2. Emma · English");

  await panel.getByRole("button", { name: "First", exact: true }).click();
  await expect(editorOf(page)).toHaveValue("First");
  await expect.poll(() => recordingLists.at(-1)).toContain("textId=First");

  await editorOf(page).fill("First, changed");
  await panel.getByRole("button", { name: "Second", exact: true }).click();
  await expect(editorOf(page)).toHaveValue("Second");
  await expect(panel.getByRole("button", { name: "First, changed", exact: true })).toBeVisible();

  await panel.getByRole("button", { name: "New text" }).click();
  await expect(editorOf(page)).toHaveValue("");
  const textMenu = page.getByRole("region", { name: "Text", exact: true }).locator("summary");
  await textMenu.click();
  await expect(page.getByText("Open a text file")).toBeVisible();
  await expect(page.getByRole("button", { name: "Save", exact: true })).toBeHidden();
  await editorOf(page).fill("Fifth");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(panel.getByRole("checkbox")).toHaveCount(5);

  await panel.getByRole("button", { name: "Third", exact: true }).click();
  await page.getByRole("radio").first().check({ force: true });
  await page.getByRole("button", { name: "Generate speech" }).click();
  await expect(panel.getByRole("button", { name: "Oliver · English" })).toHaveCount(2);
  expect(speech).toMatchObject([{ text: "Third", textId: "Third" }]);
});

test("merged texts keep all recordings", async ({ page }) => {
  await replaceAccount(page);
  page.on("dialog", (confirmation) => confirmation.accept());
  await page.goto("/app");
  const panel = panelOf(page);
  const merge = panel.getByRole("button", { name: "Merge" });
  await expect(merge).toBeHidden();
  // The first text stays opened, only its recordings change.
  const listed = page.getByRole("region", { name: "Your recordings" }).getByRole("listitem");
  await panel.getByRole("button", { name: "First", exact: true }).click();
  await expect(listed).toHaveCount(2);
  await panel.getByRole("checkbox", { name: "First" }).check();
  await expect(merge).toBeDisabled();
  await panel.getByRole("checkbox", { name: "Second" }).check();
  await merge.click();

  await expect(merge).toBeHidden();
  await expect(panel.getByRole("checkbox")).toHaveCount(3);
  await expect(editorOf(page)).toHaveValue("First\n\nSecond");
  await expect(panel.getByRole("button", { name: "· English" })).toHaveText([
    "1. Oliver · English",
    "2. Emma · English",
    "3. James · English",
  ]);
  await expect(listed).toHaveCount(3);

  await panel.getByRole("checkbox", { name: "Fourth" }).check();
  await panel.getByRole("button", { name: "Delete selected texts" }).click();
  await expect(panel.getByRole("checkbox")).toHaveCount(2);

  // Without an opened text the list has the recordings of the whole project.
  await panel.getByRole("button", { name: "New text" }).click();
  await panel.getByRole("checkbox", { name: "First" }).check();
  await panel.getByRole("button", { name: "Delete selected texts" }).click();
  await expect(panel.getByRole("checkbox")).toHaveCount(1);
  await expect(listed).toHaveCount(0);
});

test("every click on a recording in the panel shows it in the list", async ({ page }) => {
  // So low that the list is below the edge of the screen.
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 500 });
  await replaceAccount(page);
  await page.goto("/app");
  const inPanel = panelOf(page).getByRole("button", { name: "Emma · English" });
  const listed = page.getByRole("region", { name: "Your recordings" }).getByRole("listitem").filter({ hasText: "Emma" });
  await inPanel.click();
  await expect(listed).toBeInViewport();
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(listed).not.toBeInViewport();
  await inPanel.click();
  await expect(listed).toBeInViewport();
});

test("several texts are voiced at once", async ({ page }) => {
  const { orders } = await replaceAccount(page);
  await page.goto("/app");
  const panel = panelOf(page);
  await panel.getByRole("checkbox", { name: "Third" }).check();
  await panel.getByRole("checkbox", { name: "Fourth" }).check();
  const voiceSelected = page.getByRole("button", { name: "Voice selected (2)" });
  await expect(voiceSelected).toBeDisabled();
  await page.getByRole("radio").first().check({ force: true });
  await voiceSelected.click();
  await expect(voiceSelected).toBeHidden();

  await panel.getByRole("checkbox", { name: "Second" }).check();
  await expect(page.getByText("Costs 6 tokens")).toBeVisible();
  await page.getByRole("button", { name: "Voice selected (1)" }).click();
  await expect(page.getByRole("button", { name: "Generate speech" })).toBeVisible();
  expect(orders).toMatchObject([
    { textIds: ["Third", "Fourth"], language: null, allowExternal: false, again: true },
    { textIds: ["Second"] },
  ]);
});

test("recordings of the whole project are searched", async ({ page }) => {
  const { recordingLists } = await replaceAccount(page);
  await page.goto("/app");
  const listed = page.getByRole("region", { name: "Your recordings" }).getByRole("listitem");
  const search = page.getByRole("searchbox", { name: "Search: Your recordings" });
  await panelOf(page).getByRole("button", { name: "First", exact: true }).click();
  await expect(listed).toHaveCount(2);

  await search.fill("james");
  await expect(listed).toHaveCount(1);
  await expect(listed).toContainText("Second");
  expect(recordingLists.at(-1)).toContain("projectId=default&search=james");
  await search.fill("nothing like this");
  await expect(page.getByText("Nothing found")).toBeVisible();

  // A recording that is chosen in the panel is shown even when it was not found.
  await panelOf(page).getByRole("button", { name: "Emma · English" }).click();
  await expect(search).toHaveValue("");
  await expect(listed).toHaveCount(2);
});

test("the header of the app has links only on wide screens", async ({ page, isMobile }) => {
  await replaceAccount(page);
  await page.goto("/app");
  await expect(page.getByText("3,000 left")).toBeVisible();
  const links = page.getByRole("banner").getByRole("navigation", { name: "Main menu" }).getByRole("link");
  if (isMobile) await expect(links).toHaveCount(0);
  else for (const link of await links.all()) await expect(link).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("banner").getByRole("link", { name: "Pricing" })).toHaveCount(isMobile ? 0 : 1);
});

test("projects and texts are searched", async ({ page, isMobile }) => {
  test.skip(isMobile, "Narrow screens show only the current project.");
  await replaceAccount(page);
  await page.goto("/app");
  const panel = panelOf(page);
  await panel.getByRole("searchbox").fill("thi");
  await expect(panel.getByRole("checkbox")).toHaveCount(1);
  await panel.getByRole("searchbox").fill("nothing like this");
  await expect(panel.getByText("Nothing found")).toBeVisible();
  await panel.getByRole("searchbox").fill("");
  await panel.getByRole("button", { name: "Texts of the project “Default”" }).click();
  await expect(panel.getByRole("checkbox")).toHaveCount(0);
});

test("the home page leads to the app, which asks to sign in", async ({ page }) => {
  await page.goto("/ru");
  await page.locator("main").getByRole("link", { name: "Открыть приложение" }).click();
  await expect(page).toHaveURL(/\/ru\/app$/);
  await expect(page.getByText("Войдите, чтобы хранить тексты и записи в проектах.")).toBeVisible();
});
