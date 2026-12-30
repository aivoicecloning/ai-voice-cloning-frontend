import { expect, test, type Locator, type Page } from "@playwright/test";

type Project = { id: string; name: string; isDefault: boolean };
type Order = { textIds: string[]; voiceId: string; language: string | null; again: boolean };
type Text = { id: string; name: string | null; text: string };
type Recording = { id: string; textId: string; name: string | null; number: number; voiceName: string; text: string };

/** The person has already signed in, and everything that belongs to them is replaced. Voices are real. */
async function replaceAccount(page: Page) {
  const projects: Project[] = [{ id: "default", name: "Default", isDefault: true }];
  const texts: Text[] = ["First", "Second", "Third", "Fourth"].map((text) => ({ id: text, name: null, text }));
  /** The newest goes first. */
  const recordings: Recording[] = [];
  const textOf = (id: string) => texts.find((text) => text.id === id)!;
  const record = (textId: string, voiceName = "Oliver") => {
    const number = 1 + recordings.filter((recording) => recording.textId === textId).length;
    recordings.unshift({ id: `${textId}-${number}`, textId, name: null, number, voiceName, text: textOf(textId).text });
    return recordings[0];
  };
  const show = (recording: Recording) => ({
    ...recording, title: textOf(recording.textId).name ?? textOf(recording.textId).text, language: "en", status: "completed",
    translatedText: null, usedFallback: false, errorCode: null,
  });
  record("First");
  record("First", "Emma");
  record("Second", "James");
  const orders: Order[] = [];
  const speech: { text: string; textId?: string }[] = [];
  const remove = <T>(items: T[], isGone: (item: T) => boolean) => items.splice(0, items.length, ...items.filter((item) => !isGone(item)));

  await page.route("**/api/session", (route) =>
    route.fulfill({
      json: { isGuest: false, email: "maria@example.com", displayName: "Maria", balance: 3000, maxCharacters: 5000, isAdmin: false },
    }),
  );
  await page.route("**/api/projects", (route) => {
    // Another one after every change of the texts and the recordings.
    const version = JSON.stringify([texts, recordings]);
    if (route.request().method() === "GET") return route.fulfill({ json: projects.map((project) => ({ ...project, version })) });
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
    const added = { id: text, name: null, text };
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
      for (const recording of recordings) if (others.some(({ id }) => id === recording.textId)) recording.textId = first.id;
      remove(texts, (text) => others.includes(text));
      return route.fulfill({ json: first });
    }
    if (action === "voice") {
      orders.push(request.postDataJSON());
      return route.fulfill({ json: request.postDataJSON().textIds.map((id: string) => show(record(id))) });
    }
    if (request.method() === "DELETE") {
      remove(texts, ({ id }) => id === action);
      remove(recordings, ({ textId }) => textId === action);
      return route.fulfill({ status: 204 });
    }
    textOf(action).text = request.postDataJSON().text;
    return route.fulfill({ json: textOf(action) });
  });
  await page.route("**/api/projects/default/texts/*/name", (route) => {
    const renamed = textOf(route.request().url().split("/").at(-2)!);
    renamed.name = route.request().postDataJSON().name;
    return route.fulfill({ json: renamed });
  });
  await page.route(/\/api\/speech\/[^/]+(\/name)?$/, (route) => {
    const id = new URL(route.request().url()).pathname.split("/")[3];
    if (route.request().method() === "DELETE") {
      remove(recordings, (recording) => recording.id === id);
      return route.fulfill({ status: 204 });
    }
    const renamed = recordings.find((recording) => recording.id === id)!;
    renamed.name = route.request().postDataJSON().name;
    return route.fulfill({ json: show(renamed) });
  });
  await page.route(/\/api\/speech(\?|$)/, (route) => {
    if (route.request().method() === "GET") {
      const { searchParams } = new URL(route.request().url());
      const textId = searchParams.get("textId");
      const words = (searchParams.get("search") ?? "").toLowerCase();
      const skip = Number(searchParams.get("skip"));
      const found = (searchParams.get("projectId") === "new" ? [] : recordings)
        .map(show)
        .filter((recording) => !textId || recording.textId === textId)
        .filter(({ name, title, voiceName }) => `${name} ${title} ${voiceName}`.toLowerCase().includes(words));
      return route.fulfill({ json: { items: found.slice(skip, skip + 50), total: found.length } });
    }
    const order = route.request().postDataJSON();
    speech.push(order);
    const text = textOf(order.textId) ?? texts[0];
    text.text = order.text;
    return route.fulfill({ json: show(record(text.id)) });
  });
  return { orders, speech, texts, record };
}

/** As if the person had looked at another tab. */
const comeBack = (page: Page) =>
  page.evaluate(() => document.dispatchEvent(new Event("visibilitychange", { bubbles: true })));

/** What the page asks the server for. Audio is asked for by the players. */
function watchRequests(page: Page) {
  const seen: string[] = [];
  page.on("request", (request) => {
    const { pathname, search } = new URL(request.url());
    if (/^\/api\/(?!analytics|region|billing\/packages|.*\/(audio|sample)$)/.test(pathname)) seen.push(`${request.method()} ${pathname.slice(5)}${search}`);
  });
  /** Those since the last time, after the page has become quiet. */
  return async () => {
    await page.waitForTimeout(400);
    return seen.splice(0);
  };
}

/** Stands in the place of a name while it is being changed. */
const nameField = (page: Page) => page.getByRole("textbox", { name: /^Rename: / });
const newProjectField = (page: Page) => page.getByRole("textbox", { name: "Project name" });
const clickElsewhere = (page: Page) => page.locator("#text-counter").click();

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
  await newProjectField(page).fill("Podcast");
  await clickElsewhere(page);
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
  await expect(nameField(page)).toBeFocused();
  await expect(nameField(page)).toHaveValue("Podcast");
  await nameField(page).press("Escape");
  await expect(action("Rename: Podcast")).toBeFocused();
  await action("Rename: Podcast").click();
  await nameField(page).fill("Lectures");
  await clickElsewhere(page);
  await expect(page.getByRole("heading", { name: "Lectures" })).toBeAttached();
  await expect(nameField(page)).toHaveCount(0);
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.reload();
  await expect(page.getByRole("heading", { name: "Lectures" })).toBeAttached();
  await showActions("Lectures");
  await action("Delete project").click();
  await expect(page.getByRole("heading", { name: "Default" })).toBeAttached();
});

test("the button for a new project gives its place to the name", async ({ page, isMobile }) => {
  await replaceAccount(page);
  const sent: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().endsWith("/api/projects")) sent.push(request.postDataJSON().name);
  });
  await page.goto("/app");
  const menu = page.locator("main details", { has: page.locator('summary[aria-label^="Project:"]') });
  if (isMobile) await menu.locator("summary").click();
  const create = page.getByRole("button", { name: "Create new project" }).filter({ visible: true });
  const name = newProjectField(page);

  // Nothing is created without a name or after Escape, and nothing around the button moves.
  const place = (await create.boundingBox())!;
  await create.click();
  await expect(name).toBeFocused();
  expect(await create.boundingBox()).toEqual(place);
  const field = (await name.boundingBox())!;
  expect(field.y).toBeGreaterThan(place.y);
  expect(field.y + field.height).toBeLessThan(place.y + place.height);
  await name.fill("  ");
  await name.press("Enter");
  await expect(name).toHaveCount(0);
  await expect(create).toBeFocused();
  await create.click();
  await name.fill("Podcast");
  await name.press("Escape");
  await expect(name).toHaveCount(0);
  await expect(create).toBeVisible();
  expect(sent).toEqual([]);

  await page.route("**/api/projects", (route) => route.fulfill({ status: 409, json: { code: "project_limit_reached" } }), { times: 1 });
  await create.click();
  await name.fill("Podcast");
  await name.press("Enter");
  await expect(panelOf(page).getByRole("alert")).toContainText("limit of projects");
  await expect(name).toHaveValue("Podcast");
  await name.click();
  await name.press("Enter");
  await expect(page.getByRole("heading", { name: "Podcast" })).toBeAttached();
  await expect(name).toHaveCount(0);
  expect(sent).toEqual(["Podcast", "Podcast"]);
  // On a phone the menu has done its work.
  await expect(menu).not.toHaveAttribute("open");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

/** The list of projects and texts. */
const panelOf = (page: Page) => page.getByRole("navigation", { name: "Projects" });
const editorOf = (page: Page) => page.getByRole("textbox", { name: "Text", exact: true });
const saveOf = (page: Page) => page.getByRole("region", { name: "Text", exact: true }).getByRole("button", { name: "Save" });

test("a text shows its recordings, and what was typed is not lost", async ({ page }) => {
  const { speech } = await replaceAccount(page);
  await page.goto("/app");
  const panel = panelOf(page);
  await expect(panel.getByRole("checkbox")).toHaveCount(4);
  // Recordings are shown in one place only, below the editor.
  await expect(panel.getByText("Emma")).toHaveCount(0);
  const listed = page.getByRole("region", { name: "Your recordings" }).getByRole("listitem");
  await expect(listed).toHaveCount(3);

  await panel.getByRole("button", { name: "First", exact: true }).click();
  await expect(editorOf(page)).toHaveValue("First");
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
  await page.locator("[data-tab=ready]:visible").click();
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
  await expect(nameField(page)).toHaveValue("Second");
  await nameField(page).fill("Chapter two");
  await clickElsewhere(page);
  // The words stay the same.
  await row("Chapter two").click();
  await expect(editorOf(page)).toHaveValue("Second");

  await row("Chapter two").hover();
  await row("Delete the text: Chapter two").click();
  await expect(panel.getByRole("checkbox")).toHaveCount(3);
  await expect(editorOf(page)).toHaveValue("");
  expect(questions).toEqual(["Delete the text “Chapter two” with all its recordings?"]);
});

test("a name is changed in its place, and leaving it saves it", async ({ page, isMobile }) => {
  await replaceAccount(page);
  const sent: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("/name")) sent.push(request.postDataJSON().name);
  });
  await page.goto("/app");
  const panel = panelOf(page);
  const row = (name: string) => panel.getByRole("button", { name, exact: true });
  const field = nameField(page);
  async function rename(name: string) {
    await row(name).hover();
    await row(`Rename: ${name}`).click();
    await expect(field).toBeFocused();
  }

  // The words and the rows below stay where they are.
  const words = (await row("Second").locator("bdi").boundingBox())!;
  const below = await row("Third").boundingBox();
  await rename("Second");
  expect(await field.evaluate((input: HTMLInputElement) => getSelection()?.toString() || input.value.slice(input.selectionStart!, input.selectionEnd!))).toBe("Second");
  const place = await field.evaluate((input) => {
    const { x, y, height } = input.getBoundingClientRect();
    return { x: x + parseFloat(getComputedStyle(input).paddingLeft), middle: y + height / 2 };
  });
  expect(place.x).toBeCloseTo(words.x, 0);
  expect(place.middle).toBeCloseTo(words.y + words.height / 2, 0);
  if (!isMobile) expect(await row("Third").boundingBox()).toEqual(below);

  // The old name stays without a change, without a name and after Escape.
  await clickElsewhere(page);
  await expect(field).toHaveCount(0);
  await rename("Second");
  await field.fill("  ");
  await clickElsewhere(page);
  await expect(row("Second")).toBeVisible();
  await rename("Second");
  await field.fill("Something else");
  await field.press("Escape");
  await expect(row("Rename: Second")).toBeFocused();
  await expect(row("Second")).toBeVisible();
  expect(sent).toEqual([]);

  await rename("Second");
  await field.fill(" Chapter two ");
  await field.press("Enter");
  await expect(row("Rename: Chapter two")).toBeFocused();
  expect(sent).toEqual(["Chapter two"]);

  // A click on another text saves the name and opens that text.
  await rename("Chapter two");
  await field.fill("Chapter 2");
  await row("Third").click();
  await expect(editorOf(page)).toHaveValue("Third");
  await expect(row("Chapter 2")).toBeVisible();
  await expect(field).toHaveCount(0);
  expect(sent).toEqual(["Chapter two", "Chapter 2"]);
});

test("a name that could not be saved stays in its field", async ({ page }) => {
  await replaceAccount(page);
  await page.goto("/app");
  const panel = panelOf(page);
  const row = (name: string) => panel.getByRole("button", { name, exact: true });
  await page.route("**/name", (route) => route.abort(), { times: 1 });
  await row("Second").hover();
  await row("Rename: Second").click();
  await nameField(page).fill("Chapter two");
  await clickElsewhere(page);
  await expect(panel.getByRole("alert")).toBeVisible();
  await expect(nameField(page)).toHaveValue("Chapter two");
  await nameField(page).click();
  await clickElsewhere(page);
  await expect(row("Chapter two")).toBeVisible();
  await expect(panel.getByRole("alert")).toHaveCount(0);
});

test("touching an empty place saves the name even where the focus stays in the field", async ({ page }) => {
  await replaceAccount(page);
  await page.goto("/app");
  const row = (name: string) => panelOf(page).getByRole("button", { name, exact: true });
  await row("Second").hover();
  await row("Rename: Second").click();
  await nameField(page).fill("Chapter two");
  // Only this event comes from an iPhone, without a click after it.
  await page.locator("#text-counter").dispatchEvent("pointerup", { pointerType: "touch" });
  await expect(row("Chapter two")).toBeVisible();
  await expect(nameField(page)).toHaveCount(0);
});

test("the name of a text without one is not taken from its words by accident", async ({ page }) => {
  await replaceAccount(page);
  const sent: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("/name")) sent.push(request.postDataJSON().name);
  });
  await page.goto("/app");
  const panel = panelOf(page);
  await panel.getByRole("button", { name: "First", exact: true }).click();
  await editorOf(page).fill(`Two\n lines ${"and many more words ".repeat(10)}`);
  await saveOf(page).click();
  await panel.getByRole("button", { name: /^Two/ }).hover();
  await panel.getByRole("button", { name: /^Rename: Two/ }).click();
  await expect(nameField(page)).toHaveValue(/^Two lines and many more words .{20,}/);
  expect((await nameField(page).inputValue()).length).toBeLessThanOrEqual(60);
  await clickElsewhere(page);
  await expect(nameField(page)).toHaveCount(0);
  expect(sent).toEqual([]);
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
    panel.locator("> div > ul > li > div:first-child").evaluateAll((rows) =>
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

test("the panel collapses, and the text takes its place", async ({ page, isMobile }) => {
  test.skip(isMobile, "There is only one column.");
  await replaceAccount(page);
  await page.goto("/app");
  const panel = panelOf(page);
  const toggle = panel.getByRole("button", { name: "Projects", exact: true });
  const widthOf = async (name: string) =>
    Math.round((await page.getByRole("region", { name, exact: true }).boundingBox())!.width);
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const before = { voice: await widthOf("Voice"), text: await widthOf("Text") };
  // It begins on the same line as the cards, below the tabs.
  const topOf = async (part: Locator) => Math.round((await part.boundingBox())!.y);
  expect(await topOf(panel)).toBe(await topOf(page.getByRole("region", { name: "Text", exact: true })));

  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(panel.getByRole("searchbox")).toBeHidden();
  await expect(panel.getByRole("button")).toHaveCount(1);
  expect(await widthOf("Voice")).toBe(before.voice);
  expect(await widthOf("Text")).toBe(before.text + 14 * 16);

  // Only a button is left, next to the cards and on their line.
  expect(await topOf(panel)).toBe(await topOf(page.getByRole("region", { name: "Text", exact: true })));
  for (const width of [1024, 1160, 1920, 1280]) {
    await page.setViewportSize({ width, height: 720 });
    const button = (await panel.boundingBox())!;
    expect([button.width, button.height]).toEqual([56, 56]);
    expect(button.x).toBeGreaterThanOrEqual(8);
    const voice = (await page.getByRole("region", { name: "Voice", exact: true }).boundingBox())!;
    expect(voice.x - button.x - button.width).toBeCloseTo(16, 0);
    // The cards are in the middle of the page.
    const text = (await page.getByRole("region", { name: "Text", exact: true }).boundingBox())!;
    const right = (await page.evaluate(() => document.documentElement.clientWidth)) - text.x - text.width;
    if (width >= 1280) expect(Math.abs(voice.x - right)).toBeLessThanOrEqual(2);
  }

  // It is remembered. On a narrow screen there is nothing to collapse.
  await page.reload();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(page.locator('main summary[aria-label^="Project:"]')).toBeVisible();
  await page.setViewportSize({ width: 1280, height: 720 });
  await toggle.click();
  await expect(panel.getByRole("searchbox")).toBeVisible();
  expect(await widthOf("Text")).toBe(before.text);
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
  await page.locator("[data-tab=ready]:visible").click();
  await page.getByRole("radio").first().check({ force: true });
  await voiceSelected.click();
  await expect(voiceSelected).toBeHidden();

  await panel.getByRole("checkbox", { name: "Second" }).check();
  await expect(page.getByText("Costs 6 tokens")).toBeVisible();
  await page.getByRole("button", { name: "Voice selected (1)" }).click();
  await expect(page.getByRole("button", { name: "Generate speech" })).toBeVisible();
  expect(orders).toMatchObject([
    { textIds: ["Third", "Fourth"], language: null, again: true },
    { textIds: ["Second"] },
  ]);
});

test("without a paid plan several texts are not voiced, and the plans are one click away", async ({ page }) => {
  await replaceAccount(page);
  await page.route("**/texts/voice", (route) => route.fulfill({ status: 402, json: { code: "paid_plan_required" } }));
  await page.goto("/app");
  await panelOf(page).getByRole("checkbox", { name: "Third" }).check();
  await panelOf(page).getByRole("checkbox", { name: "Fourth" }).check();
  await page.locator("[data-tab=ready]:visible").click();
  await page.getByRole("radio").first().check({ force: true });
  await page.getByRole("button", { name: "Voice selected (2)" }).click();
  const alert = page.getByRole("alert").filter({ hasText: "Voicing several texts at once is available on paid plans." });
  await alert.getByRole("button").click();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("recordings are called after their text, also when it gets another name", async ({ page }) => {
  await replaceAccount(page);
  await page.goto("/app");
  const panel = panelOf(page);
  const listed = page.getByRole("region", { name: "Your recordings" }).getByRole("listitem");
  await panel.getByRole("button", { name: "First", exact: true }).click();
  await expect(listed).toHaveCount(2);
  await expect(listed.first()).toContainText("First-en-2");
  await expect(listed.last()).toContainText("First-en-1");
  await expect(listed.last().getByRole("link", { name: "Download" })).toHaveAttribute("download", "First-en-1.mp3");

  const name = "A name much longer than the list of recordings is on a phone";
  await panel.getByRole("button", { name: "First", exact: true }).hover();
  await panel.getByRole("button", { name: "Rename: First", exact: true }).click();
  await nameField(page).fill(name);
  await clickElsewhere(page);
  await expect(listed.last()).toContainText(`${name}-en-1`);
  await page.setViewportSize({ width: 320, height: 800 });
  const ending = (await listed.last().getByText("-en-1", { exact: true }).boundingBox())!;
  expect(ending.x + ending.width).toBeLessThanOrEqual(320);
});

test("a recording gets a name of its own", async ({ page, isMobile }) => {
  await replaceAccount(page);
  await page.goto("/app");
  const list = page.getByRole("region", { name: "Your recordings" });
  const listed = list.getByRole("listitem");
  const rename = (name: string) => list.getByRole("button", { name: `Rename: ${name}`, exact: true });
  await expect(listed).toHaveCount(3);
  await listed.nth(1).scrollIntoViewIfNeeded();
  if (isMobile) await expect(rename("First-en-2")).toBeInViewport();
  else await expect(rename("First-en-2")).not.toBeInViewport();

  const height = (await listed.nth(1).boundingBox())!.height;
  await listed.nth(1).hover();
  await rename("First-en-2").click();
  await expect(nameField(page)).toHaveValue("First-en-2");
  expect((await listed.nth(1).boundingBox())!.height).toBe(height);
  await nameField(page).fill("The best take");
  await clickElsewhere(page);
  await expect(listed.nth(1)).toContainText("The best take");
  await expect(listed.nth(1)).not.toContainText("-en-2");
  await expect(listed.nth(1).getByRole("link", { name: "Download" })).toHaveAttribute("download", "The best take.mp3");
  await expect(listed.last()).toContainText("First-en-1");

  // The same among the found ones, and the list behind them knows the new name too.
  const search = page.getByRole("searchbox", { name: "Search: Your recordings" });
  await search.fill("best");
  await expect(listed).toHaveCount(1);
  await listed.first().hover();
  await rename("The best take").click();
  await nameField(page).fill("The best take of all");
  await nameField(page).press("Enter");
  await expect(listed.first()).toContainText("The best take of all");
  await expect(rename("The best take of all")).toBeFocused();
  await search.fill("");
  await expect(listed).toHaveCount(3);
  await expect(listed.nth(1)).toContainText("The best take of all");
});

test("recordings of the whole project are searched", async ({ page }) => {
  await replaceAccount(page);
  await page.goto("/app");
  const listed = page.getByRole("region", { name: "Your recordings" }).getByRole("listitem");
  const search = page.getByRole("searchbox", { name: "Search: Your recordings" });
  await panelOf(page).getByRole("button", { name: "First", exact: true }).click();
  await expect(listed).toHaveCount(2);

  await search.fill("james");
  await expect(listed).toHaveCount(1);
  await expect(listed).toContainText("Second");
  await search.fill("nothing like this");
  await expect(page.getByText("Nothing found")).toBeVisible();

  // Another text has another list.
  await panelOf(page).getByRole("button", { name: "Second", exact: true }).click();
  await expect(search).toHaveValue("");
  await expect(listed).toHaveCount(1);
});

test("what is loaded is not asked for again, and a change is one request", async ({ page, isMobile }) => {
  test.skip(isMobile, "There only the texts of one project are shown.");
  await replaceAccount(page);
  await addBook(page);
  page.on("dialog", (confirmation) => confirmation.accept());
  const takeRequests = watchRequests(page);
  await page.goto("/app");
  const panel = panelOf(page);
  const row = (name: string) => panel.getByRole("button", { name, exact: true });
  const triangle = panel.getByRole("button", { name: "Texts of the project “Book”" });
  const listed = page.getByRole("region", { name: "Your recordings" }).getByRole("listitem");
  await expect(listed).toHaveCount(3);
  const first = await takeRequests();
  expect(new Set(first).size, first.join()).toBe(first.length);

  // A project that is seen for the first time.
  await triangle.click();
  await row("Chapter").click();
  await expect(listed).toHaveCount(0);
  expect(await takeRequests()).toEqual(["GET projects/new/texts?all=true", "GET speech?skip=0&take=50&projectId=new"]);

  await row("First").click();
  await expect(listed).toHaveCount(2);
  await row("Second").click();
  await expect(listed).toHaveCount(1);
  await row("Book").click();
  await expect(page.getByRole("heading", { name: "Book" })).toBeAttached();
  await row("Default Project").click();
  await expect(listed).toHaveCount(3);
  await triangle.click();
  await triangle.click();
  await panel.getByRole("checkbox", { name: "Third" }).check();
  await panel.getByRole("checkbox", { name: "Third" }).uncheck();
  await page.getByRole("searchbox", { name: "Search: Your recordings" }).fill("emma");
  await expect(listed).toHaveCount(1);
  await panel.getByRole("searchbox").fill("chap");
  await expect(row("Chapter")).toBeVisible();
  await panel.getByRole("searchbox").fill("");
  expect(await takeRequests()).toEqual([]);

  await row("Second").hover();
  await row("Rename: Second").click();
  await nameField(page).fill("Chapter two");
  await nameField(page).press("Enter");
  await row("Chapter two").click();
  await expect(listed).toContainText("Chapter two-en-1");
  expect(await takeRequests()).toEqual(["PUT projects/default/texts/Second/name"]);
  await listed.getByRole("button", { name: "Delete" }).click();
  await expect(listed).toHaveCount(0);
  expect(await takeRequests()).toEqual(["DELETE speech/Second-1"]);
  await row("Third").hover();
  await row("Delete the text: Third").click();
  await expect(row("Third")).toHaveCount(0);
  expect(await takeRequests()).toEqual(["DELETE projects/default/texts/Third"]);
});

test("coming back to the page brings what has changed elsewhere", async ({ page }) => {
  const { texts, record } = await replaceAccount(page);
  const takeRequests = watchRequests(page);
  await page.goto("/app");
  const listed = page.getByRole("region", { name: "Your recordings" }).getByRole("listitem");
  await expect(listed).toHaveCount(3);
  await takeRequests();

  await comeBack(page);
  expect((await takeRequests()).sort()).toEqual(["GET projects", "GET session"]);

  texts.push({ id: "Fifth", name: null, text: "Sent from another tab" });
  record("Fifth");
  await comeBack(page);
  await expect(panelOf(page).getByRole("button", { name: "Sent from another tab", exact: true })).toBeVisible();
  await expect(listed).toHaveCount(4);
  expect((await takeRequests()).sort()).toEqual([
    "GET projects", "GET projects/default/texts?all=true", "GET session", "GET speech?skip=0&take=50&projectId=default",
  ]);
});

test("coming back to the page shows the account that is used now", async ({ page }) => {
  await replaceAccount(page);
  await page.goto("/app");
  const listed = page.getByRole("region", { name: "Your recordings" }).getByRole("listitem");
  const row = (name: string) => panelOf(page).getByRole("button", { name, exact: true });
  await expect(listed).toHaveCount(3);
  await row("First").click();
  await expect(editorOf(page)).toHaveValue("First");

  // Somebody else has signed in in another tab.
  await page.route("**/api/session", (route) =>
    route.fulfill({ json: { isGuest: false, email: "other@example.com", displayName: "Other", balance: 7, maxCharacters: 300, isAdmin: false } }));
  await page.route("**/api/projects", (route) =>
    route.fulfill({ json: [{ id: "other", name: "Default", isDefault: true, version: "1" }] }));
  await page.route("**/api/projects/other/texts?all=true", (route) =>
    route.fulfill({ json: [{ id: "theirs", name: null, text: "Text of the other person" }] }));
  await page.route("**/api/speech?*", (route) => route.fulfill({ json: { items: [], total: 0 } }));
  await comeBack(page);
  await expect(row("Text of the other person")).toBeVisible();
  await expect(row("First")).toHaveCount(0);
  await expect(editorOf(page)).toHaveValue("");
  await expect(listed).toHaveCount(0);
  await expect(page.getByText("7 left")).toBeVisible();

  // And has signed out.
  await page.route("**/api/session", (route) => route.fulfill({ status: 204 }));
  await page.route("**/api/projects", (route) => route.fulfill({ json: [] }));
  await comeBack(page);
  await expect(page.getByText("Text of the other person")).toHaveCount(0);
  await expect(page.locator("main").getByRole("button", { name: /Google/ })).toBeVisible();
});

test("a change that was refused shows what is there now", async ({ page }) => {
  const { texts } = await replaceAccount(page);
  page.on("dialog", (confirmation) => confirmation.accept());
  await page.goto("/app");
  const row = (name: string) => panelOf(page).getByRole("button", { name, exact: true });
  await expect(row("Third")).toBeVisible();
  // It has been deleted on another device.
  texts.splice(2, 1);
  await page.route("**/api/projects/default/texts/Third", (route) => route.fulfill({ status: 404, json: { code: "not_found" } }));
  await row("Third").hover();
  await row("Delete the text: Third").click();
  await expect(panelOf(page).getByRole("alert")).toBeVisible();
  await expect(row("Third")).toHaveCount(0);
  await expect(row("Fourth")).toBeVisible();
});

test("a project with many recordings is loaded in parts, and the server searches in it", async ({ page }) => {
  const { record } = await replaceAccount(page);
  for (let number = 0; number < 60; number++) record("Third");
  const takeRequests = watchRequests(page);
  await page.goto("/app");
  const listed = page.getByRole("region", { name: "Your recordings" }).getByRole("listitem");
  const row = (name: string) => panelOf(page).getByRole("button", { name, exact: true });
  await expect(listed).toHaveCount(10);
  await takeRequests();

  await row("First").click();
  await expect(listed).toHaveCount(2);
  expect(await takeRequests()).toEqual(["GET speech?skip=0&take=50&textId=First"]);
  await page.getByRole("searchbox", { name: "Search: Your recordings" }).fill("james");
  await expect(listed).toHaveCount(1);
  expect(await takeRequests()).toEqual(["GET speech?skip=0&take=50&projectId=default&search=james"]);

  // A new recording is shown at once, also where the server has to be asked.
  await row("Fourth").click();
  await page.locator("[data-tab=ready]:visible").click();
  await page.getByRole("radio").first().check({ force: true });
  await page.getByRole("button", { name: "Generate speech" }).click();
  await expect(listed).toHaveCount(1);
  await expect(listed).toContainText("Fourth-en-1");

  await panelOf(page).getByRole("button", { name: "New text" }).click();
  await expect(listed).toHaveCount(10);
  await expect(listed.first()).toContainText("Fourth-en-1");
  await takeRequests();
  for (const count of [20, 30, 40, 50, 60, 64]) {
    await page.getByRole("button", { name: "Show more" }).click();
    await expect(listed).toHaveCount(count);
  }
  await expect(page.getByRole("button", { name: "Show more" })).toHaveCount(0);
  expect(await takeRequests()).toEqual(["GET speech?skip=51&take=50&projectId=default"]);
  await expect(listed.last()).toContainText("First-en-1");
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
