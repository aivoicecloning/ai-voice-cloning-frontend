import { expect, test, type Page } from "@playwright/test";

const TEXT = "Привет, это проверка перевода";
const TRANSLATION = "Hello, this is a translation check";

type Recording = { status: string; translatedText: string | null; errorCode?: string };

/** The person has signed in, and a recording gets ready when the test says so. Voices and languages are real. */
async function replaceSpeech(page: Page) {
  const orders: { text: string; language: string | null }[] = [];
  const recording: Recording = { status: "queued", translatedText: null };
  /** What was asked about recordings since the first order. */
  const questions: string[] = [];
  // A failed recording costs nothing.
  const cost = () => (recording.status === "failed" ? 0 : orders.reduce((sum, { text }) => sum + text.length, 0));
  const createdAt = new Date().toISOString();
  const recordings = () =>
    orders.map(({ text }) => ({
      id: "1", textId: "text", name: null, title: text, number: 1, voiceName: "Emma", text, language: "en", cost: text.length, usedFallback: false, errorCode: null,
      createdAt, ...recording,
    }));

  await page.route("**/api/session", (route) =>
    route.fulfill({
      json: { isGuest: false, email: "maria@example.com", displayName: "Maria", balance: 3000 - cost(), maxCharacters: 5000, isAdmin: false },
    }),
  );
  await page.route("**/api/projects", (route) => route.fulfill({ json: [{ id: "default", name: "Default", isDefault: true }] }));
  await page.route(/\/api\/projects\/default\/texts\?/, (route) =>
    route.fulfill({ json: orders.map(({ text }) => ({ id: "text", name: null, text, createdAt, recordings: recordings() })) }),
  );
  await page.route(/\/api\/speech(\?|$)/, (route) => {
    if (route.request().method() === "GET") {
      if (orders.length > 0) questions.push(new URL(route.request().url()).search);
      return route.fulfill({ json: { items: recordings(), total: orders.length } });
    }
    orders.push(route.request().postDataJSON());
    return route.fulfill({ status: 202, json: recordings()[0] });
  });
  await page.goto("/app");
  await page.locator("[data-tab=ready]:visible").click();
  await expect(page.getByRole("radio").first()).toBeAttached();
  return { orders, recording, questions };
}

const chooseVoice = (page: Page, language: string, number = 0) =>
  page.getByRole("radio", { name: new RegExp(language) }).nth(number).check({ force: true });

const generate = (page: Page) => page.getByRole("button", { name: "Generate speech" }).click();

test("a voice speaks its own language until another one is chosen", async ({ page }) => {
  const { orders } = await replaceSpeech(page);
  const speakIn = page.getByLabel("Speak in");
  await expect(speakIn.getByRole("option", { selected: true })).toHaveText("Voice language");

  await chooseVoice(page, "English");
  await expect(speakIn).toHaveValue("en");
  await speakIn.selectOption("de");
  await chooseVoice(page, "English", 1);
  await expect(speakIn).toHaveValue("de");
  await chooseVoice(page, "Russian");
  await expect(speakIn).toHaveValue("ru");
  await expect(page.getByText("A text in another language will be translated")).toBeVisible();

  // Nobody translates into Khmer.
  await chooseVoice(page, "Khmer");
  await expect(speakIn).toHaveValue("km");
  await expect(page.getByText("The text must be in the language of the voice")).toBeVisible();

  await speakIn.selectOption("en");
  await chooseVoice(page, "English");
  await page.getByRole("textbox", { name: "Text", exact: true }).fill(TEXT);
  await generate(page);
  await expect(page.getByRole("status").filter({ hasText: "Waiting in line" }).first()).toBeVisible();
  expect(orders).toMatchObject([{ text: TEXT, language: null }]);
});

test("the translation is shown while the voice is still at work, and nothing jumps when it has finished", async ({ page, isMobile }) => {
  // Here the hint takes two lines, more than the player.
  if (!isMobile) await page.setViewportSize({ width: 1024, height: 900 });
  const { recording } = await replaceSpeech(page);
  const text = page.getByRole("textbox", { name: "Text", exact: true });
  await text.fill(TEXT);
  await chooseVoice(page, "English");
  const button = page.locator("button[aria-busy]");
  const { width } = (await button.boundingBox())!;
  await generate(page);
  await expect(page.getByRole("button", { name: "Generating…" })).toBeDisabled();
  expect((await button.boundingBox())!.width).toBe(width);

  Object.assign(recording, { status: "running", translatedText: TRANSLATION });
  await expect(page.getByRole("status").filter({ hasText: "The voice is reading your text" })).toBeVisible();
  const row = page.getByRole("listitem").filter({ hasText: TRANSLATION });
  await expect(row.getByRole("status")).toHaveText("Generating…");
  const translation = page.getByRole("region", { name: "Translation" });
  if (!isMobile) await expect(translation).toContainText(TRANSLATION);

  const before = await row.boundingBox();
  recording.status = "completed";
  await expect(row.getByRole("button", { name: "Play" })).toBeVisible();
  if (!isMobile) expect(await row.boundingBox()).toEqual(before);

  await text.fill("Another text");
  await expect(translation).toBeHidden();
});

test("only the unfinished recording is asked about, and a failure gives the tokens back", async ({ page }) => {
  const { recording, questions } = await replaceSpeech(page);
  await page.getByRole("textbox", { name: "Text", exact: true }).fill(TEXT);
  await chooseVoice(page, "English");
  await generate(page);
  await expect(page.getByText("2,971 left")).toBeVisible();
  Object.assign(recording, { status: "failed", errorCode: "generation_failed" });
  await expect(page.getByText("3,000 left")).toBeVisible();
  expect(new Set(questions)).toEqual(new Set(["?ids=1"]));

  const count = questions.length;
  await page.waitForTimeout(2500);
  expect(questions).toHaveLength(count);
});

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test(`signs of work move calmly, reduced motion: ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await replaceSpeech(page);
    await page.getByRole("textbox", { name: "Text", exact: true }).fill(TEXT);
    await chooseVoice(page, "English");
    await generate(page);
    await expect(page.getByRole("listitem").getByRole("status")).toBeVisible();

    const turns = await page.evaluate(() =>
      document.getAnimations().flatMap((animation) => {
        const { iterations, duration } = animation.effect!.getComputedTiming();
        return iterations === Infinity ? [Number(duration)] : [];
      }),
    );
    // The button, the bar and the row in the list.
    expect(turns).toHaveLength(3);
    expect(Math.min(...turns)).toBeGreaterThanOrEqual(1000);
  });
}

test("the ticked box keeps the seed for the next recordings", async ({ page }) => {
  const seeds: (number | undefined)[] = [];
  const recordings: object[] = [];
  await page.route("**/api/session", (route) =>
    route.fulfill({ json: { isGuest: false, email: "maria@example.com", balance: 3000, maxCharacters: 5000, isAdmin: false } }),
  );
  await page.route("**/api/voices", (route) =>
    route.fulfill({ json: [{ id: "emma", name: "Emma", language: "en", isPreset: true }] }),
  );
  await page.route("**/api/languages/translation", (route) => route.fulfill({ json: ["en"] }));
  await page.route("**/api/projects", (route) => route.fulfill({ json: [{ id: "default", name: "Default", isDefault: true }] }));
  await page.route(/\/api\/projects\/default\/texts\?/, (route) => route.fulfill({ json: [] }));
  await page.route(/\/api\/speech(\?|$)/, (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: { items: recordings, total: recordings.length } });
    const { text, seed } = route.request().postDataJSON();
    seeds.push(seed);
    const number = recordings.length + 1;
    recordings.unshift({
      id: String(number), projectId: "default", textId: "text", name: null, title: text, number, voiceName: "Emma", text,
      translatedText: null, language: "en", status: "completed", cost: text.length, usedFallback: false, errorCode: null,
      createdAt: new Date().toISOString(), seed: seed ?? 100 + number,
    });
    return route.fulfill({ status: 202, json: recordings[0] });
  });
  await page.goto("/app");
  await page.locator("[data-tab=ready]:visible").click();
  await page.getByRole("radio").first().check({ force: true });
  const speak = async (text: string) => {
    const count = seeds.length;
    await page.getByRole("textbox", { name: "Text", exact: true }).fill(text);
    await generate(page);
    await expect.poll(() => seeds.length).toBe(count + 1);
  };
  const box = page.getByLabel("Keep the seed");

  await expect(box).not.toBeChecked();
  await speak("One");
  await speak("Two");
  await box.check();
  await speak("Three");
  await speak("Four");
  await box.uncheck();
  await speak("Five");
  expect(seeds).toEqual([undefined, undefined, 102, 102, undefined]);
});
