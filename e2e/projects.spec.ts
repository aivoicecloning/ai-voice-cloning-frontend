import { expect, test, type Page } from "@playwright/test";

type Project = { id: string; name: string; isDefault: boolean };
type Order = { textIds: string[]; voiceId: string; language: string | null; allowExternal: boolean; again: boolean };
type Recording = { id: string; voiceName: string; language: string; status: string };

/** The person has already signed in, and everything that belongs to them is replaced. Voices are real. */
async function replaceAccount(page: Page) {
  const projects: Project[] = [{ id: "default", name: "Default", isDefault: true }];
  const texts = ["First", "Second", "Third", "Fourth"].map((text) => ({
    id: text,
    name: null as string | null,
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
    const added = { id: text, name: null, text, createdAt: new Date().toISOString(), recordings: [] };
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
  await page.route("**/api/projects/default/texts/*/name", (route) => {
    const renamed = texts.find(({ id }) => route.request().url().endsWith(`/${id}/name`))!;
    renamed.name = route.request().postDataJSON().name;
    return route.fulfill({ json: renamed });
  });
  await page.route(/\/api\/speech(\?|$)/, (route) => {
    if (route.request().method() === "GET") {
      const { search, searchParams } = new URL(route.request().url());
      recordingLists.push(search);
      const textId = searchParams.get("textId");
      const words = searchParams.get("search") ?? "";
      const items = texts
        .filter(({ id }) => !textId || id === textId)
        .flatMap(({ name, text, recordings }) =>
          recordings.map((recording, index) => ({ ...recording, text, title: name ?? text, number: index + 1 })),
        )
        .filter(({ text, voiceName }) => `${text} ${voiceName}`.toLowerCase().includes(words.toLowerCase()));
      return route.fulfill({ json: { items, total: items.length } });
    }
    const order = route.request().postDataJSON();
    speech.push(order);
    const text = texts.find(({ id }) => id === order.textId) ?? texts[0];
    text.text = order.text;
    record(text.id);
    return route.fulfill({ json: { id: "made", textId: text.id, title: order.text, number: 1, language: "en", text: order.text, status: "completed" } });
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
  await expect(action("Create new project")).toHaveCount(isMobile ? 0 : 1);

  await openMenu();
  await expect(action("Delete project")).toHaveCount(0);
  await action("Create new project").click();
  await page.getByLabel("Project name").fill("Podcast");
  await page.getByRole("button", { name: "Create", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Podcast" })).toBeAttached();

  const podcast = page.getByRole("button", { name: "Podcast", exact: true });
  /** The buttons of a project appear under the mouse. */
  const showActions = (name: string) => (isMobile ? openMenu() : page.getByRole("button", { name, exact: true }).hover());
  if (!isMobile) {
    await page.getByRole("heading", { name: "Podcast" }).waitFor({ state: "attached" });
    await page.mouse.move(0, 0);
    await expect(podcast).toBeVisible();
    await expect(action("Rename: Podcast")).not.toBeInViewport();
  }
  await showActions("Podcast");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  await action("Rename: Podcast").click();
  await page.getByLabel("Project name").fill("Lectures");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Lectures" })).toBeAttached();

  await page.reload();
  await expect(page.getByRole("heading", { name: "Lectures" })).toBeAttached();
  await showActions("Lectures");
  await action("Delete project").click();
  await expect(page.getByRole("heading", { name: "Default" })).toBeAttached();
});

/** The list of projects and texts. */
const panelOf = (page: Page) => page.getByRole("navigation", { name: "Projects" });
const editorOf = (page: Page) => page.getByRole("textbox", { name: "Text", exact: true });
const saveOf = (page: Page) => page.getByRole("region", { name: "Text", exact: true }).getByRole("button", { name: "Save" });

test("a text shows its recordings, and what was typed is not lost", async ({ page }) => {
  const { speech, recordingLists } = await replaceAccount(page);
  await page.goto("/app");
  const panel = panelOf(page);
  await expect(panel.getByRole("checkbox")).toHaveCount(4);
  // Recordings are shown in one place only, below the editor.
  await expect(panel.getByText("Emma")).toHaveCount(0);
  const listed = page.getByRole("region", { name: "Your recordings" }).getByRole("listitem");
  await expect(listed).toHaveCount(3);

  await panel.getByRole("button", { name: "First", exact: true }).click();
  await expect(editorOf(page)).toHaveValue("First");
  await expect.poll(() => recordingLists.at(-1)).toContain("textId=First");
  await expect(listed).toHaveCount(2);

  await editorOf(page).fill("First, changed");
  await panel.getByRole("button", { name: "Second", exact: true }).click();
  await expect(editorOf(page)).toHaveValue("Second");
  await expect(panel.getByRole("button", { name: "First, changed", exact: true })).toBeVisible();

  await panel.getByRole("button", { name: "New text" }).click();
  await expect(editorOf(page)).toHaveValue("");
  await editorOf(page).fill("Fifth");
  await saveOf(page).click();
  await expect(panel.getByRole("checkbox")).toHaveCount(5);

  await panel.getByRole("button", { name: "Third", exact: true }).click();
  await page.getByRole("radio").first().check({ force: true });
  await page.getByRole("button", { name: "Generate speech" }).click();
  await expect(listed).toHaveCount(1);
  expect(speech).toMatchObject([{ text: "Third", textId: "Third" }]);
});

test("a changed text is saved with the button below it", async ({ page }) => {
  await replaceAccount(page);
  await page.goto("/app");
  const panel = panelOf(page);
  const editor = editorOf(page);
  await panel.getByRole("button", { name: "First", exact: true }).click();
  await expect(editor).toHaveValue("First");
  await expect(saveOf(page)).toBeHidden();
  const height = (await editor.boundingBox())!.height;

  await editor.fill("First, changed");
  await expect(saveOf(page)).toBeVisible();
  expect((await editor.boundingBox())!.height).toBe(height);
  await saveOf(page).click();
  await expect(saveOf(page)).toBeHidden();
  await expect(panel.getByRole("button", { name: "First, changed", exact: true })).toBeVisible();

  // What is typed while the text is being saved stays in the editor and can be saved too.
  await page.route("**/api/projects/default/texts/First", async (route) => {
    await editor.fill("First, changed again and longer");
    await route.fallback();
  }, { times: 1 });
  await editor.fill("First, changed again");
  await saveOf(page).click();
  await expect(panel.getByRole("button", { name: "First, changed again", exact: true })).toBeVisible();
  await expect(editor).toHaveValue("First, changed again and longer");
  await saveOf(page).click();
  await expect(panel.getByRole("button", { name: "First, changed again and longer", exact: true })).toBeVisible();
  await expect(panel.getByRole("checkbox")).toHaveCount(4);

  await editor.fill("a".repeat(5001));
  await expect(saveOf(page)).toBeDisabled();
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

test("a text is renamed and deleted in its row", async ({ page, isMobile }) => {
  await replaceAccount(page);
  const questions: string[] = [];
  page.on("dialog", (confirmation) => {
    questions.push(confirmation.message());
    return confirmation.accept();
  });
  await page.goto("/app");
  const panel = panelOf(page);
  const row = (name: string) => panel.getByRole("button", { name, exact: true });
  if (isMobile) await expect(row("Rename: Second")).toBeInViewport();
  else await expect(row("Rename: Second")).not.toBeInViewport();


  await row("Second").hover();
  await row("Rename: Second").click();
  await expect(page.getByLabel("Text name")).toHaveValue("Second");
  await page.getByLabel("Text name").fill("Chapter two");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  // The words stay the same.
  await row("Chapter two").click();
  await expect(editorOf(page)).toHaveValue("Second");

  await row("Chapter two").hover();
  await row("Delete the text: Chapter two").click();
  await expect(panel.getByRole("checkbox")).toHaveCount(3);
  await expect(editorOf(page)).toHaveValue("");
  expect(questions).toEqual(["Delete the text “Chapter two” with all its recordings?"]);
});

test("the keyboard reaches the buttons of a row", async ({ page, isMobile }) => {
  test.skip(isMobile, "There they are always visible.");
  await replaceAccount(page);
  await page.goto("/app");
  await panelOf(page).getByRole("checkbox", { name: "Third" }).focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const rename = panelOf(page).getByRole("button", { name: "Rename: Third" });
  await expect(rename).toBeFocused();
  await expect(rename).toBeInViewport({ ratio: 0.9 });
});

test("texts stand under the name of their project", async ({ page, isMobile }) => {
  test.skip(isMobile, "There the project is chosen in the menu.");
  await replaceAccount(page);
  await page.goto("/app");
  const leftOf = async (locator: ReturnType<Page["locator"]>) => (await locator.boundingBox())!.x;
  const project = await leftOf(panelOf(page).getByRole("button", { name: "Default Project", exact: true }));
  const nameIndent = 12;
  expect(await leftOf(panelOf(page).getByRole("checkbox", { name: "Third" }))).toBeGreaterThan(project + nameIndent);
  expect(await leftOf(panelOf(page).getByRole("button", { name: "New text" }))).toBeGreaterThan(project + nameIndent);
});

/** A second project, "Book", with one text. */
async function addBook(page: Page) {
  await page.route("**/api/projects", (route) =>
    route.fulfill({ json: [{ id: "default", name: "Default", isDefault: true }, { id: "new", name: "Book", isDefault: false }] }),
  );
  await page.route(/\/api\/projects\/new\/texts(\?|$)/, (route) =>
    route.fulfill({ json: [{ id: "Chapter", name: null, text: "Chapter", createdAt: new Date().toISOString(), recordings: [] }] }),
  );
}

test("only the project of the opened text has a background", async ({ page, isMobile }) => {
  test.skip(isMobile, "There the project is chosen in the menu.");
  await replaceAccount(page);
  await addBook(page);
  await page.goto("/app");
  const panel = panelOf(page);
  const marked = () =>
    panel.locator("> ul > li > div:first-child").evaluateAll((rows) =>
      rows.filter((row) => getComputedStyle(row).backgroundColor !== "rgba(0, 0, 0, 0)").map((row) => row.textContent),
    );
  await panel.getByRole("button", { name: "Third", exact: true }).click();
  await expect.poll(marked).toEqual(["Default Project"]);

  await panel.getByRole("button", { name: "Texts of the project “Book”" }).click();
  await panel.getByRole("button", { name: "Chapter", exact: true }).click();
  await expect.poll(marked).toEqual(["Book"]);
});

test("only the triangle collapses a project", async ({ page, isMobile }) => {
  test.skip(isMobile, "There only the texts of one project are shown.");
  await replaceAccount(page);
  await addBook(page);
  await page.goto("/app");
  const triangleOf = (name: string) => panelOf(page).getByRole("button", { name: `Texts of the project “${name}”` });
  const texts = panelOf(page).getByRole("checkbox");
  const chapter = panelOf(page).getByRole("button", { name: "Chapter", exact: true });
  await expect(texts).toHaveCount(4);
  await triangleOf("Book").click();
  await expect(texts).toHaveCount(5);

  await chapter.click();
  await expect(page.getByRole("heading", { name: "Book" })).toBeAttached();
  await expect(texts).toHaveCount(5);
  await page.reload();
  await expect(texts).toHaveCount(5);

  await triangleOf("Default Project").click();
  await expect(texts).toHaveCount(1);
  await page.reload();
  await expect(chapter).toBeVisible();
  await expect(texts).toHaveCount(1);
});

test("every expanded project ends with a button for a new text", async ({ page, isMobile }) => {
  test.skip(isMobile, "There only the texts of one project are shown.");
  await replaceAccount(page);
  await addBook(page);
  await page.goto("/app");
  const panel = panelOf(page);
  const topOf = async (locator: ReturnType<Page["locator"]>) => (await locator.boundingBox())!.y;
  await expect(panel.getByRole("button", { name: "New text" })).toHaveCount(1);
  await panel.getByRole("button", { name: "Texts of the project “Book”" }).click();
  await expect(panel.getByRole("button", { name: "New text" })).toHaveCount(2);

  const inBook = panel.getByRole("button", { name: "New text: Book" });
  expect(await topOf(panel.getByRole("button", { name: "New text: Default Project" }))).toBeGreaterThan(
    await topOf(panel.getByRole("checkbox", { name: "Fourth" })),
  );
  expect(await topOf(inBook)).toBeGreaterThan(await topOf(panel.getByRole("checkbox", { name: "Chapter" })));

  const before = await topOf(inBook);
  await inBook.click();
  await expect(page.getByRole("heading", { name: "Book" })).toBeAttached();
  await expect(editorOf(page)).toHaveValue("");
  expect(await topOf(inBook)).toBe(before);
});

test("the panel ends together with the list of recordings", async ({ page, isMobile }) => {
  test.skip(isMobile, "There is only one column.");
  await replaceAccount(page);
  await page.goto("/app");
  const bottomOf = async (locator: ReturnType<Page["locator"]>) => {
    const { y, height } = (await locator.boundingBox())!;
    return Math.round(y + height);
  };
  const list = page.getByRole("region", { name: "Your recordings" });
  await expect(list.getByRole("listitem")).toHaveCount(3);
  const longest = await bottomOf(list);
  expect(await bottomOf(panelOf(page))).toBe(longest);

  await panelOf(page).getByRole("button", { name: "Second", exact: true }).click();
  await expect(list.getByRole("listitem")).toHaveCount(1);
  expect(await bottomOf(list)).toBeLessThan(longest);
  expect(await bottomOf(panelOf(page))).toBe(await bottomOf(list));
});

test("another language opens the same project with the text that was typed", async ({ page }) => {
  await replaceAccount(page);
  await page.route("**/api/projects", (route) =>
    route.fulfill({ json: [{ id: "new", name: "Book", isDefault: false }, { id: "default", name: "Default", isDefault: true }] }),
  );
  await page.goto("/app?project=default");
  await panelOf(page).getByRole("button", { name: "Second", exact: true }).click();
  await editorOf(page).fill("Second, changed");
  await page.getByRole("banner").getByRole("combobox").selectOption("de");
  await expect(page).toHaveURL(/\/de\/app\?project=default$/);
  await expect(editorOf(page)).toHaveValue("Second, changed");
  await expect(page.getByRole("heading", { name: "Default Project" })).toBeAttached();
  // It is still the same text, not a new one.
  await page.getByRole("region", { name: "Text", exact: true }).getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByRole("checkbox", { name: /Second, changed/ })).toHaveCount(1);
  await expect(page.getByRole("checkbox")).toHaveCount(4);
});

test("recordings fit the narrowest screen", async ({ page, isMobile }) => {
  test.skip(isMobile, "sets its own width");
  await page.setViewportSize({ width: 320, height: 800 });
  await replaceAccount(page);
  await page.goto("/app");
  await expect(page.getByRole("region", { name: "Your recordings" }).getByRole("listitem")).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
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

test("recordings are called after their text, also when it gets another name", async ({ page }) => {
  await replaceAccount(page);
  await page.goto("/app");
  const panel = panelOf(page);
  const listed = page.getByRole("region", { name: "Your recordings" }).getByRole("listitem");
  await panel.getByRole("button", { name: "First", exact: true }).click();
  await expect(listed).toHaveCount(2);
  await expect(listed.first()).toContainText("First-en-1");
  await expect(listed.last()).toContainText("First-en-2");
  await expect(listed.last().getByRole("link", { name: "Download" })).toHaveAttribute("download", "First-en-2.mp3");

  const name = "A name much longer than the list of recordings is on a phone";
  await panel.getByRole("button", { name: "First", exact: true }).hover();
  await panel.getByRole("button", { name: "Rename: First", exact: true }).click();
  await page.getByLabel("Text name").fill(name);
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(listed.last()).toContainText(`${name}-en-2`);
  await page.setViewportSize({ width: 320, height: 800 });
  const ending = (await listed.last().getByText("-en-2", { exact: true }).boundingBox())!;
  expect(ending.x + ending.width).toBeLessThanOrEqual(320);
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

  // Another text has another list.
  await panelOf(page).getByRole("button", { name: "Second", exact: true }).click();
  await expect(search).toHaveValue("");
  await expect(listed).toHaveCount(1);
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
  await panel.getByRole("button", { name: "Texts of the project “Default Project”" }).click();
  await expect(panel.getByRole("checkbox")).toHaveCount(0);
});

test("the home page leads to the app, which asks to sign in", async ({ page }) => {
  await page.goto("/ru");
  await page.locator("main").getByRole("link", { name: "Открыть приложение" }).click();
  await expect(page).toHaveURL(/\/ru\/app$/);
  await expect(page.getByText("Войдите, чтобы хранить тексты и записи в проектах.")).toBeVisible();
});
