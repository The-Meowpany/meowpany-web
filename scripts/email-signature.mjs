// Builds the company's email signature in both languages:
//
//   node scripts/email-signature.mjs
//
// The signature is a mosaic of illustrated tiles, one image and one link each, in the site's own
// visual language: mail programs don't load web fonts or animations, so every tile is drawn here in a
// browser and the first one, with the cat, is saved as an animated GIF. The tiles go to
// public/brand/mail-*, the signatures to integrations/email/<lang>.html.
// It needs a Chromium browser (Edge or Chrome). Set BROWSER to its path if it isn't found.
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

import { site, whatsappLink } from "../src/content/site.ts";

const browser = [process.env.BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((path) => path && existsSync(path));
if (!browser) throw new Error("No Chromium browser found: set BROWSER to its path.");
const root = process.cwd();
const origin = "https://meowpany.us.ci";
const font = (weight) => `data:font/woff2;base64,${readFileSync(join(root, `src/styles/fonts/fira-sans-latin-${weight}-normal.woff2`)).toString("base64")}`;
const word = `data:image/png;base64,${readFileSync(join(root, "public/brand/wordmark-light.png")).toString("base64")}`;
// The cat's eyes, a path and an ellipse each, are taken out of the mark: drawn apart, they can blink.
const mark = readFileSync(join(root, "public/brand/mark.svg"), "utf8");
const face = mark.replace(/<(ellipse cx="(57|100)|path d="M(53\.7304|99\.4896))[^>]*\/>/g, "").replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, "");

const copy = {
  es: { tagline: "Ingeniería de<br>software a medida", hi: "¡Hola!", book: "Agende una<br>llamada", bookNote: "30 minutos, sin costo", work: "Casos", workNote: "Vea lo que hicimos", first: "72 horas", firstNote: "Primera versión gratis", linkedin: "Síganos", alt: "The Meowpany, ingeniería de software a medida", home: "/", firstHash: "#primera-version", bookPath: "/agendar/", workPath: "/casos/", hello: "Hola, les escribo desde un correo de The Meowpany." },
  en: { tagline: "Custom software<br>engineering", hi: "Hello!", book: "Book<br>a call", bookNote: "30 minutes, free", work: "Our work", workNote: "See what we've built", first: "72 hours", firstNote: "Free first version", linkedin: "Follow us", alt: "The Meowpany, custom software engineering", home: "/en/", firstHash: "#first-version", bookPath: "/en/book/", workPath: "/en/work/", hello: "Hi, I'm writing from a The Meowpany email." },
};
const range = (n) => Array.from({ length: n }, (_, i) => i);
const FRAMES = 24;

// Every tile is drawn at its place on a 600 × 340 board; the gaps between them stay transparent.
const tiles = { hero: [0, 0, 394, 204], book: [402, 0, 198, 204], wa: [0, 212, 144, 128], work: [152, 212, 144, 128], web: [304, 212, 144, 128], in: [456, 212, 144, 128] };
const at = (key) => { const [x, y, w, h] = tiles[key]; return `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; };
const board = (t) => `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Fira; font-weight: 700; src: url(${font(700)}) } @font-face { font-family: Fira; font-weight: 800; src: url(${font(800)}) }
* { box-sizing: border-box; margin: 0 } body { width: 600px; height: 340px; background: transparent; font-family: Fira; position: relative; overflow: hidden }
.t { position: absolute; border-radius: 18px; overflow: hidden; color: #fff } .t svg { position: absolute; inset: 0; width: 100%; height: 100% }
.hero { background: #8f3a60 } .hero .word { position: absolute; left: 26px; top: 30px; width: 170px }
.hero p { position: absolute; left: 26px; top: 72px; font: 800 22.5px/1.14 Fira; color: #ffe3ee }
.hero .url { position: absolute; left: 26px; bottom: 24px; padding: 7px 13px; border-radius: 99px; background: #fff; color: #8f3a60; font: 700 13.5px/1 Fira }
.book { background: #4a2140 } .book b { position: absolute; left: 20px; bottom: 42px; font: 800 23px/1.06 Fira } .book small { position: absolute; left: 20px; bottom: 19px; font: 700 12.5px/1 Fira; color: #f0a3c2 }
.small b { position: absolute; left: 15px; bottom: 33px; font: 800 18px/1 Fira } .small small { position: absolute; left: 15px; bottom: 14px; font: 700 11.5px/1 Fira; opacity: .92 }
.wa { background: #1c9a55 } .work { background: #052c27 } .web { background: #f9dfe9; color: #8f3a60 } .in { background: #0a66c2 }
</style>
<div class="t hero" style="${at("hero")}"><svg viewBox="0 0 394 204"><g id="waves" fill="none" stroke="#a24b74" stroke-width="1.2"></g><g id="cat"><g transform="translate(220 60) scale(1.24)">${face}<ellipse id="e1" cx="57" cy="66.46" rx="6.27" ry="6.29" fill="#fff"/><ellipse id="e2" cx="101" cy="66.46" rx="6.27" ry="6.29" fill="#fff"/></g></g><g id="hi"><path d="M262 8h58a13 13 0 0 1 13 13v8a13 13 0 0 1-13 13h-34l-13 11 1-11h-12a13 13 0 0 1-13-13v-8a13 13 0 0 1 13-13z" fill="#fff" transform="translate(6 2)"/><text x="297" y="33" text-anchor="middle" font-family="Fira" font-weight="800" font-size="16" fill="#8f3a60">${t.hi}</text></g></svg><img class="word" src="${word}"><p>${t.tagline}</p><span class="url">meowpany.us.ci</span></div>
<div class="t book" style="${at("book")}"><svg viewBox="0 0 198 204"><g fill="none" stroke="#6b3a5e">${range(9).map((i) => `<circle cx="168" cy="22" r="${26 + i * 22}"/>`).join("")}</g><g transform="rotate(8 130 64)"><rect x="84" y="24" width="92" height="86" rx="14" fill="#fff"/><path d="M84 38a14 14 0 0 1 14-14h64a14 14 0 0 1 14 14v10H84z" fill="#ca678e"/><path d="M106 16v16M154 16v16" stroke="#ffd9e7" stroke-width="7" stroke-linecap="round"/>${range(12).map((i) => `<rect x="${94 + (i % 4) * 19}" y="${57 + Math.floor(i / 4) * 16}" width="13" height="11" rx="3" fill="${i === 6 ? "#8f3a60" : "#f3d9e3"}"/>`).join("")}</g></svg><b>${t.book}</b><small>${t.bookNote}</small></div>
<div class="t small wa" style="${at("wa")}"><svg viewBox="0 0 144 128"><circle cx="126" cy="10" r="58" fill="#26ad64"/><g transform="translate(70 12)"><path d="M14 0h34a14 14 0 0 1 14 14v12a14 14 0 0 1-14 14H30L14 52V40A14 14 0 0 1 0 26V14A14 14 0 0 1 14 0z" fill="#fff"/><g fill="#1c9a55"><circle cx="18" cy="20" r="4.5"/><circle cx="31" cy="20" r="4.5"/><circle cx="44" cy="20" r="4.5"/></g></g></svg><b>WhatsApp</b><small>${site.whatsappDisplay}</small></div>
<div class="t small work" style="${at("work")}"><svg viewBox="0 0 144 128"><path d="M0 0h62L30 128H0z" fill="#3a4354"/><path d="M62 0h50L80 128H30z" fill="#0f6f5c"/><path d="M112 0h32v128H80z" fill="#a8391f"/><g fill="none" stroke="#fff" stroke-opacity=".28">${range(6).map((i) => `<circle cx="16" cy="28" r="${8 + i * 10}" clip-path="url(#l)"/>`).join("")}${range(5).map((i) => `<path d="M${56 - i * 2} ${18 + i * 14}q12 -14 24 0t24 0"/>`).join("")}${range(6).map((i) => `<path d="M98 92Q118 86 148 ${20 + i * 18}"/>`).join("")}</g><rect y="70" width="144" height="58" fill="#000" opacity=".28"/><clipPath id="l"><path d="M0 0h62L30 128H0z"/></clipPath></svg><b>${t.work}</b><small>${t.workNote}</small></div>
<div class="t small web" style="${at("web")}"><svg viewBox="0 0 144 128"><g transform="translate(3 -9) rotate(-6 88 40)"><rect x="46" y="14" width="88" height="60" rx="9" fill="#fff" stroke="#e3a9c1" stroke-width="1.5"/><path d="M46 28h88" stroke="#e3a9c1" stroke-width="1.5"/><g fill="#ca678e"><circle cx="55" cy="21" r="2.6"/><circle cx="64" cy="21" r="2.6"/><circle cx="73" cy="21" r="2.6"/><rect x="55" y="36" width="36" height="7" rx="3.5"/><rect x="55" y="57" width="24" height="9" rx="4.5"/></g><rect x="55" y="47" width="28" height="4" rx="2" fill="#f0c6d7"/><svg x="97" y="34" width="32" height="30" viewBox="0 0 158 125">${mark.replace(/^[\s\S]*?<svg[^>]*>|<\/svg>\s*$/g, "")}</svg></g></svg><b>${t.first}</b><small>${t.firstNote}</small></div>
<div class="t small in" style="${at("in")}"><svg viewBox="0 0 144 128"><g fill="none" stroke="#3f8fdc" stroke-width="1.4"><path d="M74 24L112 44L96 14L134 24M112 44L138 66M74 24L88 60L112 44"/></g><g fill="#fff"><circle cx="74" cy="24" r="6"/><circle cx="96" cy="14" r="4"/><circle cx="134" cy="24" r="5"/><circle cx="88" cy="60" r="4.5"/><circle cx="138" cy="66" r="5"/></g><rect x="97" y="29" width="30" height="30" rx="8" fill="#fff"/><text x="112" y="51.5" text-anchor="middle" font-family="Fira" font-weight="800" font-size="20" fill="#0a66c2">in</text></svg><b>LinkedIn</b><small>${t.linkedin}</small></div>
<script>
// One frame of the loop: the cat breathes, its greeting floats, and it blinks twice.
function draw(i) {
  const p = (i / ${FRAMES}) * Math.PI * 2;
  document.getElementById("cat").setAttribute("transform", "translate(0 " + (Math.sin(p) * 4).toFixed(2) + ")");
  document.getElementById("hi").setAttribute("transform", "translate(0 " + (Math.sin(p + 1.2) * 2.5).toFixed(2) + ")");
  const open = { 13: 0.35, 14: 0.08, 15: 0.45, 18: 0.35, 19: 0.08, 20: 0.45 }[i] ?? 1;
  for (const id of ["e1", "e2"]) document.getElementById(id).setAttribute("ry", 6.29 * open);
  let d = "";
  for (let n = 0; n < 11; n++) { const y = 8 + n * 21; d += "<path d='M-10 " + (y + Math.sin(n * 0.5) * 5) + " C 90 " + (y - 34) + ", 160 " + (y + 46 + Math.cos(n * 0.4) * 7) + ", 250 " + y + " S 360 " + (y - 22) + ", 410 " + (y + 12) + "'/>"; }
  document.getElementById("waves").innerHTML = d;
}
draw(0);
</script>`;

const temp = mkdtempSync(join(tmpdir(), "signature-"));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/** A browser of its own showing one page: replacing the page of a running one leaves its screenshots waiting. */
async function open(file) {
  const port = 9400 + Math.floor(Math.random() * 500);
  const edge = spawn(browser, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), "signature-"))}`, "--hide-scrollbars", "--no-first-run", pathToFileURL(file).href], { stdio: "ignore" });
  let target;
  for (let i = 0; i < 50 && !target; i++) { await wait(300); try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((item) => item.type === "page"); } catch { /* still starting */ } }
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve) => { socket.onopen = resolve; });
  let id = 0; const pending = new Map();
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (typeof message?.id !== "number") return;
    const resolve = pending.get(message.id);
    if (typeof resolve !== "function") return;
    resolve(message.result);
    pending.delete(message.id);
  };
  const send = (method, params = {}) => new Promise((resolve) => { pending.set(++id, resolve); socket.send(JSON.stringify({ id, method, params })); });
  await send("Emulation.setDeviceMetricsOverride", { width: 600, height: 340, deviceScaleFactor: 2, mobile: false });
  await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } });
  await send("Runtime.evaluate", { expression: "document.fonts.ready.then(() => new Promise((r) => setTimeout(r, 400)))", awaitPromise: true });
  const shot = async (key) => {
    const [x, y, width, height] = tiles[key];
    const { data } = await send("Page.captureScreenshot", { format: "png", clip: { x, y, width, height, scale: 1 } });
    return Buffer.from(data, "base64");
  };
  return { send, shot, close: async () => { send("Browser.close"); await wait(500); socket.close(); edge.kill(); } };
}

const F = "font-family:'Fira Sans','Segoe UI',Helvetica,Arial,sans-serif;";
const signature = (lang, base) => {
  const t = copy[lang];
  const href = { hero: origin + t.home, book: origin + t.bookPath, wa: whatsappLink(t.hello).replaceAll("&", "&amp;"), work: origin + t.workPath, web: origin + t.home + t.firstHash, in: site.linkedin };
  const alt = { hero: t.alt, book: t.book.replace("<br>", " "), wa: `WhatsApp ${site.whatsappDisplay}`, work: t.work, web: `${t.first}. ${t.firstNote}`, in: "LinkedIn" };
  const color = { hero: "#8f3a60", book: "#4a2140", wa: "#1c9a55", work: "#0f6f5c", web: "#8f3a60", in: "#0a66c2" };
  const cell = (key, percent) => `<td width="${percent}" style="width:${percent};padding:0 4px 8px 4px;"><a href="${href[key]}" target="_blank" style="text-decoration:none;color:${color[key]};${F}font-size:14px;font-weight:700;"><img src="${base}mail-${lang}-${key}.${key === "hero" ? "gif" : "png"}" width="${tiles[key][2]}" alt="${alt[key]}" style="display:block;border:0;width:100%;height:auto;border-radius:18px;"></a></td>`;
  const row = (cells) => `<table cellpadding="0" cellspacing="0" border="0" role="presentation" width="100%" style="width:100%;"><tr>${cells}</tr></table>`;
  return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="width:100%;max-width:608px;"><tr><td>${row(cell("hero", "66.2%") + cell("book", "33.8%"))}${row(["wa", "work", "web", "in"].map((key) => cell(key, "25%")).join(""))}</td></tr></table>`;
};

const out = join(root, "integrations", "email");
const brand = join(root, "public", "brand");
mkdirSync(out, { recursive: true });
for (const lang of ["es", "en"]) {
  const file = join(temp, `${lang}.html`);
  writeFileSync(file, board(copy[lang]));
  const { send, shot, close } = await open(file);
  const frames = [];
  for (let i = 0; i < FRAMES; i++) { await send("Runtime.evaluate", { expression: `draw(${i})` }); frames.push(await shot("hero")); }
  const gif = await sharp(frames, { join: { animated: true } }).gif({ delay: frames.map(() => 110), loop: 0, colours: 64, effort: 4, dither: 0, interFrameMaxError: 4 }).toFile(join(brand, `mail-${lang}-hero.gif`));
  console.log(lang, "hero", Math.round(gif.size / 1024), "KB");
  for (const key of ["book", "wa", "work", "web", "in"]) {
    const info = await sharp(await shot(key)).png({ palette: true, quality: 95, effort: 10 }).toFile(join(brand, `mail-${lang}-${key}.png`));
    console.log(lang, key, Math.round(info.size / 1024), "KB");
  }
  await close();
  writeFileSync(join(out, `${lang}.html`), signature(lang, `${origin}/brand/`) + "\n");
}

const mail = (lang, dark) => `<div class="mail${dark ? " dark" : ""}">${lang === "es" ? "<p>Hola, Carolina:</p><p>Le adjunto la propuesta con el alcance que conversamos. Cualquier duda, quedo a las órdenes.</p><p>Saludos,</p>" : "<p>Hi Carolina,</p><p>Here's the proposal with the scope we discussed. Let me know if you have any questions.</p><p>Best,</p>"}${signature(lang, "../../public/brand/")}</div>`;
writeFileSync(join(out, "index.html"), `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Firma de correo · The Meowpany</title>
<style>body{margin:0;padding:28px;background:#e9e6e8;font:14px/1.55 'Segoe UI',system-ui,sans-serif;color:#2b282d}.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,560px),1fr));gap:22px;max-width:1400px;margin:auto}.mail{padding:24px 26px;border-radius:12px;background:#fff}.dark{background:#1f1f22;color:#e8e6e9}p{margin:0 0 12px}</style>
<div class="cols">${mail("es")}${mail("es", true)}${mail("en")}${mail("en", true)}</div></html>
`);
process.exit(0);
