// Draws the share images (public/og/<id>.jpg) that don't exist yet, with the Playwright Chromium the e2e
// tests already use, so no local Chrome or image library is needed. The workflows that add a news post
// run it; it also works on any computer:
//
//   npm run dev                 # in one terminal
//   npm run og:missing          # in another; add --all to redraw every image
//
// scripts/og-images.mjs remains the way to redraw everything with a local Chrome and mozjpeg.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const base = process.argv.find((arg) => arg.startsWith("http")) ?? "http://localhost:4321";
const all = process.argv.includes("--all");
const ids = await (await fetch(`${base}/og-card/ids.json`)).json();
const out = join(process.cwd(), "public", "og");
mkdirSync(out, { recursive: true });

const todo = ids.filter((id) => all || !existsSync(join(out, `${id}.jpg`)));
if (todo.length) {
  // CHROMIUM_PATH points at another Chromium when Playwright's own browser isn't installed.
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const id of todo) {
    await page.goto(`${base}/og-card/${id}/`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: join(out, `${id}.jpg`), type: "jpeg", quality: 84 });
    console.log(`${id}.jpg`);
  }
  await browser.close();
}
if (all) copyFileSync(join(out, "es-home.jpg"), join(process.cwd(), "public", "og.jpg"));
console.log(`${todo.length} share images drawn, ${ids.length - todo.length} already there.`);
