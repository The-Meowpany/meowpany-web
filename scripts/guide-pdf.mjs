// Prints the online-selling guide to public/guia/como-vender-en-linea-uruguay.pdf, from the same
// page visitors read, so the two never drift apart. Run it while `npm run dev` is serving the site:
//
//   node scripts/guide-pdf.mjs [http://localhost:4321]
//
// It needs a Chromium browser (Edge or Chrome). Set BROWSER to its path if it isn't found.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, statSync } from "node:fs";
import { join } from "node:path";

const base = process.argv[2] ?? "http://localhost:4321";
const browser = [
  process.env.BROWSER,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
].filter(Boolean).find((path) => existsSync(path));
if (!browser) throw new Error("No Chromium browser found: set BROWSER to its path.");

const dir = join(process.cwd(), "public", "guia");
mkdirSync(dir, { recursive: true });
const file = join(dir, "como-vender-en-linea-uruguay.pdf");
execFileSync(browser, [
  "--headless=new", "--disable-gpu", "--no-pdf-header-footer", "--virtual-time-budget=6000",
  `--print-to-pdf=${file}`, `${base}/guia/vender-en-linea-uruguay/`,
], { stdio: "ignore" });
console.log(`${file} ${Math.round(statSync(file).size / 1024)} KB`);
