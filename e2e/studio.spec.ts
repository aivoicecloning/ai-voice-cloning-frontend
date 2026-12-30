import { expect, test, type Page } from "@playwright/test";
import { routing } from "../src/i18n/routing";

const OWN_VOICE = "11111111-1111-1111-1111-111111111111";

/** Google, own voices and the paid part of the backend are replaced, everything else before signing in is real. */
async function replaceGoogle(page: Page) {
  const account = { isGuest: false, email: "maria@example.com", displayName: "Maria", maxCharacters: 5000, isAdmin: false };
  const recordings: object[] = [];
  const orders: { voiceId: string; text: string }[] = [];
  let isSignedIn = false;
  const session = () => ({ ...account, balance: 300 - orders.reduce((sum, { text }) => sum + text.length, 0) });

  await page.route("https://accounts.google.com/gsi/client", (route) =>
    route.fulfill({
      contentType: "text/javascript",
      body: `
        window.google = { accounts: {
          id: { initialize: () => {}, prompt: () => {}, cancel: () => {} },
          oauth2: { initTokenClient: (options) => ({ requestAccessToken: () => {
            window.asked = [...(window.asked ?? []), options.prompt];
            if (window.isGoogleClosed) options.error_callback({ type: "popup_closed" });
            else options.callback({ access_token: "test" });
          } }) },
        } };`,
    }),
  );
  await page.route("**/api/session/google", (route) => {
    isSignedIn = true;
    return route.fulfill({ json: session() });
  });
  await page.route("**/api/session", (route) => (isSignedIn ? route.fulfill({ json: session() }) : route.fallback()));
  const voices: object[] = [];
  await page.route("**/api/voices", async (route) => {
    if (route.request().method() === "GET") return route.fulfill({ json: [...voices, ...(await (await route.fetch()).json())] });
    if (!isSignedIn) return route.fallback();
    const form = route.request().postDataBuffer()!;
    // Less than five seconds of the test tone.
    if (form.length < 40_000) return route.fulfill({ status: 400, json: { code: "sample_too_short" } });
    const name = /name="name"\r\n\r\n(.*)\r\n/.exec(form.toString("latin1"))![1];
    const voice = { id: OWN_VOICE, name, language: "en", isPreset: false, isTrained: false };
    voices.unshift(voice);
    return route.fulfill({ json: voice });
  });
  await page.route(`**/api/voices/${OWN_VOICE}`, (route) => {
    voices.length = 0;
    return route.fulfill({ status: 204 });
  });
  await page.route("**/api/projects", (route) =>
    route.fulfill({ json: isSignedIn ? [{ id: "default", name: "Default", isDefault: true }] : [] }),
  );
  await page.route(/\/api\/projects\/default\/texts\?/, (route) =>
    route.fulfill({
      json: orders.map(({ text }) => ({
        id: "text", name: null, text, createdAt: new Date().toISOString(),
        recordings: [{ id: "1", voiceName: "Test voice", language: "en", status: "completed" }],
      })),
    }),
  );
  await page.route(/\/api\/speech(\?|$)/, (route) => {
    if (route.request().method() === "GET")
      return route.fulfill({ json: { items: recordings, total: recordings.length } });
    const order = route.request().postDataJSON();
    const recording = {
      id: "1", textId: "text", name: null, title: order.text, number: 1, voiceName: "Test voice", text: order.text, translatedText: null, language: "en", status: "completed",
      cost: order.text.length, usedFallback: false, errorCode: null, createdAt: new Date().toISOString(),
    };
    orders.push(order);
    recordings.unshift(recording);
    return route.fulfill({ status: 202, json: recording });
  });
  return orders;
}

/** The window that opens when a guest presses something that needs an account. */
const signInWindow = (page: Page) => page.getByRole("dialog", { name: "Sign in to add a voice" });
const continueWithGoogle = (page: Page) => signInWindow(page).getByRole("button", { name: "Sign in with Google" }).click();

const asked = (page: Page) => page.evaluate(() => (window as unknown as { asked?: string[] }).asked ?? []);

test("a visitor signs in when the recording is started, and then records and saves a voice", async ({ page }) => {
  const orders = await replaceGoogle(page);
  const saves: string[] = [];
  page.on("request", (request) => {
    if (request.url().endsWith("/api/voices") && request.method() === "POST") saves.push(request.url());
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Record your voice" }).click();

  const newVoice = page.getByRole("dialog", { name: "Add a voice" });
  const begin = newVoice.getByRole("button", { name: "Start recording" });
  await begin.click();
  await expect(signInWindow(page).getByRole("button", { name: "Sign in with Telegram" })).toBeVisible();

  // Closing the window of Google and then ours leaves the window of the voice as it was.
  await page.evaluate(() => Object.assign(window, { isGoogleClosed: true }));
  await continueWithGoogle(page);
  expect(await asked(page)).toEqual(["select_account"]);
  await signInWindow(page).getByRole("button", { name: "Close" }).click();
  await expect(signInWindow(page)).toBeHidden();
  await expect(begin).toBeVisible();

  // The microphone waits for another press.
  await page.evaluate(() => Object.assign(window, { isGoogleClosed: false }));
  await begin.click();
  await continueWithGoogle(page);
  await expect(signInWindow(page)).toBeHidden();
  await expect(newVoice.getByRole("button", { name: "Stop" })).toBeHidden();
  await begin.click();
  await expect(newVoice.getByRole("button", { name: "Stop" })).toContainText("0:06", { timeout: 10_000 });
  await newVoice.getByRole("button", { name: "Stop" }).click();
  await newVoice.getByLabel("Voice name").fill("Test voice");
  await newVoice.getByLabel(/my own voice/).check();

  await newVoice.getByRole("button", { name: "Save the voice" }).click();
  await expect(newVoice).toBeHidden();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  expect(saves).toHaveLength(1);
  const voice = page.getByRole("radio", { name: /Test voice/ });
  await expect(voice).toBeChecked();

  // Nobody asks to sign in again.
  await textOf(page).fill("Hello from the test");
  await expect(page.getByRole("banner").getByText("Costs 19 tokens")).toBeVisible();
  await page.getByRole("button", { name: "Generate speech" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Ready to play" })).toBeVisible();
  expect(orders).toMatchObject([{ voiceId: OWN_VOICE, text: "Hello from the test" }]);

  page.on("dialog", (confirmation) => confirmation.accept());
  await page.getByRole("button", { name: "Delete the voice Test voice" }).click();
  await expect(voice).toBeHidden();
});

test("a voice is not saved when Google refuses", async ({ page }) => {
  await replaceGoogle(page);
  await page.route("**/api/session/google", (route) => route.fulfill({ status: 401, json: { code: "google_token_invalid" } }));
  await page.goto("/");
  await page.getByRole("button", { name: "Record your voice" }).click();
  const newVoice = page.getByRole("dialog", { name: "Add a voice" });
  await newVoice.getByRole("button", { name: "Upload a file" }).click();
  await newVoice.locator('input[type="file"]').setInputFiles({ name: "Aunt.wav", mimeType: "audio/wav", buffer: tone(6) });
  await newVoice.getByLabel(/my own voice/).check();
  await newVoice.getByRole("button", { name: "Save the voice" }).click();
  await continueWithGoogle(page);
  await expect(signInWindow(page).getByRole("alert")).toHaveText("Google sign-in failed. Please try again.");
  await signInWindow(page).getByRole("button", { name: "Close" }).click();
  await expect(newVoice.getByRole("button", { name: "Save the voice" })).toBeEnabled();
});

test("a visitor signs in to hear the text, the recording starts by itself and the web app opens", async ({ page }) => {
  const orders = await replaceGoogle(page);
  await page.goto("/");
  await page.locator("[data-tab=ready]:visible").click();
  const voice = page.getByRole("region", { name: "Voice", exact: true }).getByRole("radio").first();
  // The circle itself is hidden, people press its card.
  await voice.check({ force: true });
  const name = await voice.evaluate((input) => input.nextElementSibling!.textContent!);
  await textOf(page).fill("Hello from the test");

  // Closing the window orders nothing and keeps the text.
  const signIn = page.getByRole("dialog", { name: "Almost ready" });
  await page.getByRole("button", { name: "Generate speech" }).click();
  await signIn.getByRole("button", { name: "Close" }).click();
  await expect(signIn).toBeHidden();
  await expect(textOf(page)).toHaveValue("Hello from the test");
  expect(orders).toHaveLength(0);

  await page.getByRole("button", { name: "Generate speech" }).click();
  await expect(signIn).toContainText("300 free tokens");
  await signIn.getByRole("button", { name: "Google" }).click();

  // The recording starts, and the person continues in the web app with the same voice and text.
  await expect(page).toHaveURL(/\/app$/);
  await expect(signIn).toBeHidden();
  // The home page stays in the document, but hidden.
  await expect(page.getByRole("status").filter({ hasText: "Ready to play" })).toBeVisible();
  await expect(textOf(page)).toHaveValue("Hello from the test");
  await expect(page.getByRole("button", { name: "Hello from the test", exact: true })).toHaveAttribute("aria-current", "true");
  await expect(page.getByText("281 left").filter({ visible: true })).toBeVisible();
  await expect(page.getByRole("radio", { name: new RegExp(`^${name}`) })).toBeChecked();
  expect(orders).toHaveLength(1);
  expect(orders[0]).toMatchObject({ text: "Hello from the test" });
});

test("a quiet microphone is recorded louder, and the browser remembers how much", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      const context = new AudioContext();
      const volume = new GainNode(context, { gain: 0.02 });
      const output = context.createMediaStreamDestination();
      const voice = new OscillatorNode(context, { frequency: 300 });
      voice.connect(volume).connect(output);
      voice.start();
      return output.stream;
    };
  });
  await page.route("**/api/session", (route) =>
    route.fulfill({ json: { isGuest: false, email: "maria@example.com", displayName: "Maria", balance: 300, maxCharacters: 5000, isAdmin: false } }),
  );
  await page.goto("/");
  await page.getByRole("button", { name: "Record your voice" }).click();
  const newVoice = page.getByRole("dialog", { name: "Add a voice" });
  const volume = newVoice.getByRole("slider", { name: "Microphone volume" });
  await expect(volume).toHaveValue("1");

  /** The loudest sample of what was recorded. */
  async function record(start: string) {
    await newVoice.getByRole("button", { name: start }).click();
    await expect(newVoice.getByRole("button", { name: "Stop" })).toContainText("0:05", { timeout: 10_000 });
    await newVoice.getByRole("button", { name: "Stop" }).click();
    return newVoice.locator("audio").evaluate(async (audio: HTMLAudioElement) => {
      const bytes = await (await fetch(audio.src)).arrayBuffer();
      const samples = (await new AudioContext().decodeAudioData(bytes)).getChannelData(0);
      return samples.slice(samples.length / 2).reduce((peak, sample) => Math.max(peak, Math.abs(sample)), 0);
    });
  }
  const quiet = await record("Start recording");
  const original = newVoice.getByRole("button", { name: "Original" });
  await expect(original).toHaveAttribute("aria-pressed", "true");
  await newVoice.getByRole("button", { name: "Reduced noise" }).click();
  await expect(newVoice.locator("audio")).toBeVisible();
  await expect(original).toHaveAttribute("aria-pressed", "false");
  await volume.fill("8");
  const loud = await record("Record again");
  await expect(original).toHaveAttribute("aria-pressed", "true");
  expect(quiet).toBeGreaterThan(0.01);
  expect(loud / quiet).toBeGreaterThan(6);
  expect(loud / quiet).toBeLessThan(10);

  await page.reload();
  await page.getByRole("button", { name: "Record your voice" }).click();
  await expect(volume).toHaveValue("8");
});

/** A tone as a WAV file: 8,000 samples a second, 8 bits each. */
function tone(seconds: number) {
  const rate = 8000;
  const header = Buffer.alloc(44);
  header.write("RIFF");
  header.writeUInt32LE(36 + rate * seconds, 4);
  header.write("WAVEfmt ", 8);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(rate, 24);
  header.writeUInt32LE(rate, 28);
  header.writeUInt16LE(1, 32);
  header.writeUInt16LE(8, 34);
  header.write("data", 36);
  header.writeUInt32LE(rate * seconds, 40);
  const samples = Uint8Array.from({ length: rate * seconds }, (_, index) => 128 + 60 * Math.sin(index / 3));
  return Buffer.concat([header, samples]);
}

test("noise reduction is optional, reversible and uploads only the selected sample", async ({ page }) => {
  await replaceGoogle(page);
  const uploads: string[][] = [];
  await page.exposeFunction("inspectFiles", (names: string[]) => uploads.push(names));
  await page.addInitScript(() => {
    const send = window.fetch;
    window.fetch = async (url, init) => {
      if (init?.body instanceof FormData && init.body.has("recording")) {
        const files = [...init.body.values()].filter(value => value instanceof File);
        await Reflect.get(window, "inspectFiles")(files.map(file => file.name));
        // Keep the dialog open to check what is sent after switching back.
        return Response.json({ code: "unknown" }, { status: 400 });
      }
      return send(url, init);
    };
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Record your voice" }).click();
  const dialog = page.getByRole("dialog", { name: "Add a voice" });
  await dialog.getByRole("button", { name: "Upload a file" }).click();
  const input = dialog.locator('input[type="file"]');
  const original = dialog.getByRole("button", { name: "Original" });
  const reduced = dialog.getByRole("button", { name: "Reduced noise" });
  const save = dialog.getByRole("button", { name: "Save the voice" });
  const audio = dialog.locator("audio");
  const size = () => audio.evaluate(async (player: HTMLAudioElement) => (await (await fetch(player.src)).blob()).size);
  await input.setInputFiles({ name: "voice.wav", mimeType: "audio/wav", buffer: tone(32) });
  await expect(original).toHaveAttribute("aria-pressed", "true");
  await expect.poll(size).toBe(tone(32).length);
  await reduced.click();
  await expect.poll(size).toBe(44 + 30 * 48000 * 2);
  await original.click();
  await expect.poll(size).toBe(tone(32).length);
  await reduced.click();
  await expect.poll(size).toBe(44 + 30 * 48000 * 2);
  await input.setInputFiles({ name: "other.wav", mimeType: "audio/wav", buffer: tone(6) });
  await expect(original).toHaveAttribute("aria-pressed", "true");
  await reduced.click();
  await expect.poll(size).toBe(44 + 6 * 48000 * 2);
  await dialog.getByLabel(/my own voice/).check();
  await save.click();
  await continueWithGoogle(page);
  await expect.poll(() => uploads).toEqual([["denoised.wav"]]);
  await original.click();
  await save.click();
  await expect.poll(() => uploads).toEqual([["denoised.wav"], ["other.wav"]]);
});

test("replacing a file cancels pending noise reduction", async ({ page }) => {
  let release!: () => void;
  const waiting = new Promise<void>(resolve => { release = resolve; });
  await page.route("**/rnnoise*.wasm", async route => {
    await waiting;
    await route.continue();
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Record your voice" }).click();
  const dialog = page.getByRole("dialog", { name: "Add a voice" });
  await dialog.getByRole("button", { name: "Upload a file" }).click();
  const input = dialog.locator('input[type="file"]');
  const save = dialog.getByRole("button", { name: "Save the voice" });
  await input.setInputFiles({ name: "one.wav", mimeType: "audio/wav", buffer: tone(6) });
  const loading = page.waitForRequest("**/rnnoise*.wasm");
  await dialog.getByRole("button", { name: "Reduced noise" }).click();
  await loading;
  await expect(save).toBeDisabled();
  await input.setInputFiles({ name: "two.wav", mimeType: "audio/wav", buffer: tone(7) });
  release();
  await expect(save).toBeEnabled();
  await expect(dialog.getByRole("button", { name: "Original" })).toHaveAttribute("aria-pressed", "true");
  const audio = dialog.locator("audio");
  await expect.poll(() => audio.evaluate((player: HTMLAudioElement) => player.duration)).toBe(7);
});

test("failed noise reduction leaves the original available", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Record your voice" }).click();
  const dialog = page.getByRole("dialog", { name: "Add a voice" });
  await dialog.getByRole("button", { name: "Upload a file" }).click();
  await dialog.locator('input[type="file"]').setInputFiles({ name: "bad.wav", mimeType: "audio/wav", buffer: Buffer.of(1) });
  await dialog.getByRole("button", { name: "Reduced noise" }).click();
  await expect(dialog.getByText(/Couldn’t reduce/)).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Original" })).toHaveAttribute("aria-pressed", "true");
  await expect(dialog.getByRole("button", { name: "Save the voice" })).toBeEnabled();
});

test("a visitor makes a voice from a file", async ({ page }) => {
  await replaceGoogle(page);
  await page.goto("/");
  const voices = page.getByRole("region", { name: "Voice", exact: true });
  const chooser = page.waitForEvent("filechooser");
  await voices.locator("label[data-upload]").click();
  await (await chooser).setFiles({ name: "Grandmother.wav", mimeType: "audio/wav", buffer: tone(2) });

  // The file is already in the window and gives the voice its name.
  const newVoice = page.getByRole("dialog", { name: "Add a voice" });
  await expect(newVoice.getByLabel("Voice name")).toHaveValue("Grandmother");
  await newVoice.getByLabel(/my own voice/).check();
  // The voice is saved by itself after signing in.
  await newVoice.getByRole("button", { name: "Save the voice" }).click();
  await continueWithGoogle(page);
  await expect(newVoice.getByRole("alert")).toContainText("at least 5 seconds");

  await newVoice
    .getByLabel("Grandmother.wav")
    .setInputFiles({ name: "longer.wav", mimeType: "audio/wav", buffer: tone(6) });
  await expect(newVoice.getByRole("alert")).toBeHidden();
  await newVoice.getByRole("button", { name: "Reduced noise" }).click();
  await expect(newVoice.getByRole("button", { name: "Save the voice" })).toBeEnabled();
  await expect(newVoice.getByRole("button", { name: "Reduced noise" })).toHaveAttribute("aria-pressed", "true");
  await newVoice.getByRole("button", { name: "Save the voice" }).click();
  await expect(newVoice).toBeHidden();
  const voice = voices.getByRole("radio", { name: /Grandmother/ });
  await expect(voice).toBeChecked();

  page.on("dialog", (confirmation) => confirmation.accept());
  await voices.getByRole("button", { name: "Delete the voice Grandmother" }).click();
  await expect(voice).toBeHidden();
});

test("ready voices and the voices of the person stand in separate tabs", async ({ page }) => {
  await page.route("**/api/voices", (route) =>
    route.fulfill({
      json: [
        { id: OWN_VOICE, name: "Grandmother", language: "de", isPreset: false, isTrained: false },
        { id: "emma", name: "Emma", language: "en", isPreset: true, isTrained: false },
        { id: "ivan", name: "Ivan", language: "ru", isPreset: true, isTrained: false },
      ],
    }),
  );
  await page.goto("/");
  const voices = page.getByRole("region", { name: "Voice", exact: true });
  const ready = page.getByRole("tab", { name: "Text to speech" });
  const own = page.getByRole("tab", { name: "Voice cloning" });
  const names = () => voices.getByRole("radio").evaluateAll((radios) => radios.map((radio) => radio.nextElementSibling!.textContent));
  const record = voices.getByRole("button", { name: "Record your voice" });

  // The voices of the person come first.
  await expect(own).toHaveAttribute("aria-selected", "true");
  await expect.poll(names).toEqual(["Grandmother"]);
  await expect(record).toBeVisible();
  await voices.getByRole("radio").check({ force: true });

  await own.press("ArrowLeft");
  await expect(ready).toBeFocused();
  await expect(ready).toHaveAttribute("aria-selected", "true");
  expect(await names()).toEqual(["Emma", "Ivan"]);
  await expect(record).toHaveCount(0);
  await voices.getByLabel("Voice language").selectOption("ru");
  expect(await names()).toEqual(["Ivan"]);
  await voices.getByLabel("Voice language").selectOption("");
  const search = voices.getByRole("searchbox");
  await search.fill("EMM");
  expect(await names()).toEqual(["Emma"]);
  await search.fill("russ");
  expect(await names()).toEqual(["Ivan"]);
  await search.fill("nobody");
  await expect(voices.getByText("Nothing found")).toBeVisible();

  // What was chosen in the other tab stays chosen.
  await own.click();
  expect(await names()).toEqual(["Grandmother"]);
  await expect(voices.getByRole("radio")).toBeChecked();
});

test("the sample of a voice stops when the other tab is opened, and can be played again", async ({ page }) => {
  await page.goto("/");
  await page.locator("[data-tab=ready]:visible").click();
  const play = page.getByRole("button", { name: /^Listen to / }).first();
  const stop = page.getByRole("button", { name: /^Stop / });
  await play.click();
  await expect(stop).toBeVisible();
  await page.locator("[data-tab=own]:visible").click();
  await page.locator("[data-tab=ready]:visible").click();
  await expect(play).toBeVisible();
  await expect(stop).toHaveCount(0);
  await play.click();
  await expect(stop).toBeVisible();
});

test("a voice sample is dropped on the card", async ({ page }) => {
  await page.goto("/");
  // The page has come to life when its tabs work.
  await page.getByRole("tab", { name: "Text to speech" }).click();
  await expect(page.getByRole("radio").first()).toBeAttached();
  await page.getByRole("tab", { name: "Voice cloning" }).click();
  const files = await page.evaluateHandle(() => {
    const data = new DataTransfer();
    data.items.add(new File([new Uint8Array(9000)], "Uncle.wav", { type: "audio/wav" }));
    return data;
  });
  await page.getByText("Drag a file here").dispatchEvent("drop", { dataTransfer: files });
  await expect(page.getByRole("dialog", { name: "Add a voice" }).getByLabel("Voice name")).toHaveValue("Uncle");
});

test("speech cannot be ordered past the website without signing in", async ({ request }) => {
  await request.post("/api/session");
  const [voice] = await (await request.get("/api/voices")).json();
  const response = await request.post("/api/speech", {
    data: { voiceId: voice.id, text: "Hello", language: null },
  });
  expect(response.status()).toBe(401);
  expect((await response.json()).code).toBe("sign_in_required");
  await request.delete("/api/session/account");
});

const textOf = (page: Page) => page.getByRole("textbox", { name: "Text", exact: true });
const languageOf = (page: Page) => page.getByRole("banner").getByRole("combobox");

/** The page is shown but does not react yet, as on a slow phone. Returns what lets it come to life. */
async function holdScripts(page: Page) {
  let load = () => {};
  const isLoading = new Promise<void>((resolve) => (load = resolve));
  await page.route("**/_next/static/**/*.js*", async (route) => {
    await isLoading;
    await route.fallback();
  });
  return load;
}

test("what was typed before the scripts are loaded stays", async ({ page }) => {
  const load = await holdScripts(page);
  await page.goto("/", { waitUntil: "commit" });
  const text = textOf(page);
  await text.fill("Typed early");
  await expect(page.locator("#text-counter")).toHaveText(/^0 of/);
  load();
  await expect(page.locator("#text-counter")).toHaveText(/^11 of/);
  await page.locator("[data-tab=ready]:visible").click();
  await expect(page.getByRole("radio").first()).toBeAttached();
  await text.press("End");
  await text.pressSequentially(" and later");
  await expect(text).toHaveValue("Typed early and later");
});

const themeOf = (page: Page) => page.evaluate(() => document.documentElement.dataset.theme);
const themeButton = (page: Page) => page.getByRole("button", { name: "Switch between light and dark" });

test("a button pressed before the scripts are loaded does its work as soon as it can, once", async ({ page }) => {
  const load = await holdScripts(page);
  await page.goto("/", { waitUntil: "commit" });
  await expect(themeButton(page)).toBeVisible();
  const theme = await themeOf(page);
  // Impatient people press again.
  for (let press = 0; press < 3; press++) await themeButton(page).click();
  expect(await themeOf(page)).toBe(theme);
  load();
  await expect.poll(() => themeOf(page)).not.toBe(theme);
  const changed = await themeOf(page);
  await page.waitForTimeout(1000);
  expect(await themeOf(page)).toBe(changed);
});

test("of several buttons pressed early only the last one counts", async ({ page }) => {
  const load = await holdScripts(page);
  await page.goto("/", { waitUntil: "commit" });
  await expect(themeButton(page)).toBeVisible();
  const theme = await themeOf(page);
  await themeButton(page).click();
  await page.getByRole("button", { name: "Record your voice" }).click();
  load();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await themeOf(page)).toBe(theme);
});

test("an early press is forgotten when the person does something else", async ({ page }) => {
  const load = await holdScripts(page);
  await page.goto("/", { waitUntil: "commit" });
  await page.getByRole("button", { name: "Record your voice" }).click();
  await textOf(page).click();
  load();
  await page.waitForTimeout(2000);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("a press that the page holds back is repeated until it gets through", async ({ page }) => {
  await page.goto("/");
  await page.locator("[data-tab=ready]:visible").click();
  await expect(page.getByRole("radio").first()).toBeAttached();
  await page.getByRole("tab", { name: "Voice cloning" }).click();
  // React does this to a press on a part of the page that has not come to life yet.
  await page.evaluate(() => {
    const holdBack = (event: Event) => event.stopPropagation();
    document.addEventListener("click", holdBack, true);
    setTimeout(() => document.removeEventListener("click", holdBack, true), 1000);
  });
  await page.getByRole("button", { name: "Record your voice" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("an example can be started before the scripts are loaded", async ({ page }) => {
  const load = await holdScripts(page);
  await page.goto("/", { waitUntil: "commit" });
  const example = page.getByRole("button", { name: /^Play: / }).first();
  const text = (await example.getAttribute("aria-label"))!.replace("Play: ", "");
  await example.click();
  load();
  await expect(page.getByRole("button", { name: `Pause: ${text}` })).toBeVisible();
});

test("a language chosen before the scripts are loaded is used", async ({ page }) => {
  const load = await holdScripts(page);
  await page.goto("/", { waitUntil: "commit" });
  await textOf(page).fill("Typed early");
  await languageOf(page).selectOption("de");
  load();
  await expect(page).toHaveURL(/\/de$/);
  await expect(textOf(page)).toHaveValue("Typed early");
  await expect(languageOf(page)).toHaveValue("de");

  // The browser fills in the fields again when the person comes back to the page. It is not a choice.
  await page.goto("/about");
  await page.goBack();
  await page.locator("[data-tab=ready]:visible").click();
  await expect(page.getByRole("radio").first()).toBeAttached();
  await expect(languageOf(page)).toHaveValue("de");
  await expect(page).toHaveURL(/\/de$/);
});

test("the text stays when the language changes while the page comes to life", async ({ page }) => {
  // The page asks who the person is as soon as the header reacts. The text field reacts a moment later.
  await page.addInitScript(() => {
    const send = window.fetch;
    window.fetch = (...request) => {
      if (request[0] === "/api/session") {
        window.fetch = send;
        setTimeout(() => {
          const list = document.querySelector<HTMLSelectElement>("header select")!;
          list.value = "de";
          list.dispatchEvent(new Event("change", { bubbles: true }));
        });
      }
      return send(...request);
    };
  });
  const load = await holdScripts(page);
  await page.goto("/", { waitUntil: "commit" });
  await textOf(page).fill("Typed early");
  load();
  await expect(page).toHaveURL(/\/de$/);
  await expect(textOf(page)).toHaveValue("Typed early", { timeout: 5000 });
});

test("the text and the voice stay when the language changes", async ({ page }) => {
  await page.goto("/");
  await page.locator("[data-tab=ready]:visible").click();
  await page.getByRole("radio").nth(1).check({ force: true });
  const nameOfChosen = () => page.getByRole("radio", { checked: true }).evaluate((radio) => radio.nextElementSibling!.textContent);
  const voice = await nameOfChosen();
  await textOf(page).fill("In English");
  await languageOf(page).selectOption("de");
  await expect(page).toHaveURL(/\/de$/);
  await expect(textOf(page)).toHaveValue("In English");
  await expect.poll(nameOfChosen).toBe(voice);

  await textOf(page).fill("In German");
  await page.getByRole("radio").nth(2).check({ force: true });
  const another = await nameOfChosen();
  await languageOf(page).selectOption("en");
  await expect(page).toHaveURL(({ pathname }) => pathname === "/");
  await expect(textOf(page)).toHaveValue("In German");
  await expect.poll(nameOfChosen).toBe(another);
  await expect(page.getByRole("button", { name: "Generate speech" })).toBeEnabled();
});

test("the page becomes quiet after a change of the language to English", async ({ page }) => {
  await page.goto("/ru/guide");
  await languageOf(page).selectOption("en");
  await expect(page).toHaveURL(/\.?[^/]\/guide$/);
  await page.waitForTimeout(1000);
  const { origin } = new URL(page.url());
  const requests: string[] = [];
  page.on("request", (request) => request.url().startsWith(origin) && requests.push(request.url()));
  await page.waitForTimeout(1000);
  expect(requests).toEqual([]);
});

test("a text file longer than the limit cannot be sent", async ({ page }) => {
  await page.goto("/ru");
  await page.locator("[data-tab=ready]:visible").click();
  await expect(page.getByRole("radio").first()).toBeAttached();
  await page.getByRole("region", { name: "Текст", exact: true }).locator("summary").click();
  await page
    .getByLabel("Открыть текстовый файл")
    .setInputFiles({ name: "text.txt", mimeType: "text/plain", buffer: Buffer.from("слово ".repeat(1000)) });
  await expect(page.getByText("5 999 из 5 000 символов")).toBeVisible();
  await expect(page.getByRole("button", { name: "Озвучить", exact: true })).toBeDisabled();
});

for (const locale of routing.locales) {
  test(`buttons in ${locale} fit their text and the page fits the screen at any width`, async ({ page, isMobile }) => {
    test.skip(isMobile, "sets its own widths");
    await page.goto(`/${locale === "en" ? "" : locale}`);
    await page.locator("[data-tab=ready]:visible").click();
    await expect(page.getByRole("radio").first()).toBeAttached();
    for (const width of [320, 375, 640, 768, 1024, 1100, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const clipped = await page.locator("main button:visible, main button:visible span").evaluateAll((elements) =>
        elements
          .filter((element) => element.scrollHeight > element.clientHeight || element.scrollWidth > element.clientWidth)
          .map((element) => element.textContent),
      );
      expect(clipped, `width ${width}`).toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `width ${width}`).toBe(0);
    }
  });
}
