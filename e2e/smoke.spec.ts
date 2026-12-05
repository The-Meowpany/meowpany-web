import { expect, test } from "@playwright/test";

test("home loads in Spanish", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Meowpany/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("language switch reaches the English home", async ({ page }) => {
  await page.goto("/");
  await page.locator("a.lang[data-switch]").click();
  await page.waitForURL(/\/en\//);
  await expect(page).toHaveURL(/\/en\//);
});

test("WhatsApp float is present with a link", async ({ page }) => {
  await page.goto("/");
  const link = page.locator("a.wa-float");
  await expect(link).toBeAttached();
  await expect(link).toHaveAttribute("href", /wa\.me/);
});

test("no console errors or uncaught exceptions on home", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const url = msg.location().url;
    // Known third-party / optional-backend noise that is not an app error.
    if (url.includes("cloudflareinsights") || url.includes("localhost:8787")) return;
    if (msg.text().includes("cloudflareinsights")) return;
    errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});
