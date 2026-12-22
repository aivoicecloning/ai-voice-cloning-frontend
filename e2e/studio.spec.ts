import { expect, test } from "@playwright/test";

test("a guest records a voice and gets speech without signing up", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add your voice" }).click();

  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Start recording" }).click();
  await expect(dialog.getByRole("button", { name: "Stop" })).toContainText("0:06", { timeout: 10_000 });
  await dialog.getByRole("button", { name: "Stop" }).click();
  await dialog.getByLabel("Voice name").fill("Test voice");
  await dialog.getByLabel(/my own voice/).check();
  await dialog.getByRole("button", { name: "Save the voice" }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByRole("radio", { name: /Test voice/ })).toBeChecked();

  await page.getByRole("textbox", { name: "Text" }).fill("Hello from the test");
  await expect(page.getByText("Costs 19 tokens")).toBeVisible();
  await page.getByLabel(/partner service/).check();
  await page.getByRole("button", { name: "Generate speech" }).click();

  // The same text cannot be ordered twice while it is being recorded.
  await expect(page.getByRole("button", { name: "Generating…" })).toBeDisabled();
  await expect(page.getByText("Ready to play")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("button", { name: "Generate speech" })).toBeEnabled();

  const recording = page.getByRole("listitem").filter({ hasText: "Hello from the test" });
  await recording.getByRole("button", { name: "Play" }).click({ timeout: 20_000 });
  await expect(recording.getByRole("button", { name: "Pause" })).toBeVisible();
  await expect(page.getByText("481 left")).toBeVisible();

  page.on("dialog", (confirmation) => confirmation.accept());
  await recording.getByRole("button", { name: "Delete" }).click();
  await expect(recording).toBeHidden();
  await page.getByRole("button", { name: "Delete the voice Test voice" }).click();
  await expect(page.getByRole("radio", { name: /Test voice/ })).toBeHidden();
});

test("a text file longer than the limit cannot be sent", async ({ page }) => {
  await page.goto("/ru");
  await page
    .getByLabel("Открыть текстовый файл")
    .setInputFiles({ name: "text.txt", mimeType: "text/plain", buffer: Buffer.from("слово ".repeat(100)) });
  await expect(page.getByText("599 из 300 символов")).toBeVisible();
  await expect(page.getByRole("button", { name: "Озвучить", exact: true })).toBeDisabled();
});

for (const address of ["/", "/ru"]) {
  test(`buttons of ${address} fit their text at any width`, async ({ page }) => {
    await page.goto(address);
    await expect(page.getByRole("radio").first()).toBeAttached();
    for (const width of [320, 375, 640, 768, 1024, 1100, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      const clipped = await page.locator("main button:visible").evaluateAll((buttons) =>
        buttons
          .filter((button) => button.scrollHeight > button.clientHeight || button.scrollWidth > button.clientWidth)
          .map((button) => button.textContent),
      );
      expect(clipped, `width ${width}`).toEqual([]);
    }
  });
}
