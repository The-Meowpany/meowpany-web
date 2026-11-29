// Regenerates the share images in public/og/ from the card template. Run it while `npm run dev` is
// serving the site, after changing a page title, a news post or an industry page:
//
//   node scripts/og-images.mjs [http://localhost:4321]
//
// It needs a Chromium browser (Edge or Chrome). Set BROWSER to its path if it isn't found.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const base = process.argv[2] ?? "http://localhost:4321";
const candidates = [
  process.env.BROWSER,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean);
const browser = candidates.find((path) => existsSync(path));
if (!browser) throw new Error("No Chromium browser found: set BROWSER to its path.");

const ids = await (await fetch(`${base}/og-card/ids.json`)).json();
const out = join(process.cwd(), "public", "og");
mkdirSync(out, { recursive: true });
for (const id of ids) {
  // Saved as JPEG: link previews (WhatsApp in particular) skip heavy images, and a PNG of these
  // gradients weighs over 400 KB.
  const shot = join(tmpdir(), `og-${id}.png`);
  const file = join(out, `${id}.jpg`);
  execFileSync(browser, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--window-size=1200,630", "--virtual-time-budget=4000", `--screenshot=${shot}`, `${base}/og-card/${id}/`,
  ], { stdio: "ignore" });
  await sharp(shot).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
  rmSync(shot);
  console.log(`${id}.jpg ${Math.round(statSync(file).size / 1024)} KB`);
}
// The Spanish home card is also the fallback for any page without its own image.
copyFileSync(join(out, "es-home.jpg"), join(process.cwd(), "public", "og.jpg"));
const stale = readdirSync(out).filter((name) => !ids.includes(name.replace(/\.jpg$/, "")));
if (stale.length) console.log(`Not used any more (delete if intended): ${stale.join(", ")}`);
