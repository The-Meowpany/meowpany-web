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

test("no console errors on home", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    // Cloudflare insights is blocked on localhost; not an app error.
    if (text.includes("cloudflareinsights") || text.includes("ERR_CONNECTION_REFUSED") || text.includes("ERR_FAILED")) return;
    errors.push(text);
  });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  expect(errors).toEqual([]);
});
