// Builds the company's email signature in both languages:
//
//   node scripts/email-signature.mjs
//
// public/brand/email-<lang>.png is the header, drawn with the site's typefaces because mail programs
// don't load web fonts. integrations/email/<lang>.html is the signature itself (tables and inline
// styles, the only layout mail programs agree on) and index.html a page to copy it from.
// It needs a Chromium browser (Edge or Chrome). Set BROWSER to its path if it isn't found.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

import { site, whatsappLink } from "../src/site.ts";

const browser = [process.env.BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((path) => path && existsSync(path));
if (!browser) throw new Error("No Chromium browser found: set BROWSER to its path.");
const root = process.cwd();
const origin = "https://meowpany.us.ci";
const data = (file, type) => `data:${type};base64,${readFileSync(join(root, file)).toString("base64")}`;

const copy = {
  es: { tagline: "Ingeniería de software a medida", line: "Sitios web, apps y sistemas para empresas.", book: "Agendar una llamada", work: "Ver casos", first: "Su primera versión, funcionando en 72 horas y sin costo.", home: "/", bookPath: "/agendar/", workPath: "/casos/", hello: "Hola, les escribo desde un correo de The Meowpany." },
  en: { tagline: "Custom software engineering", line: "Websites, apps and systems for businesses.", book: "Book a call", work: "See our work", first: "Your first version, working within 72 hours and free.", home: "/en/", bookPath: "/en/book/", workPath: "/en/work/", hello: "Hi, I'm writing from a The Meowpany email." },
};

// 500 × 112 shown, drawn at three times that size.
const header = (t) => `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: Fira; font-weight: 700; src: url(${data("src/styles/fonts/fira-sans-latin-700-normal.woff2", "font/woff2")}); }
* { box-sizing: border-box; margin: 0 }
body { width: 500px; height: 112px; background: transparent; overflow: hidden }
.card { position: relative; width: 500px; height: 112px; display: flex; align-items: center; gap: 20px; padding: 0 28px; border-radius: 16px; overflow: hidden;
  background: radial-gradient(60% 150% at 88% -10%, rgb(202 103 142 / 62%), transparent 70%), radial-gradient(40% 120% at 20% 120%, rgb(202 103 142 / 30%), transparent 70%), #242026; }
.grid { position: absolute; inset: 0; opacity: .5; background: linear-gradient(90deg, rgb(255 255 255 / 6%) 1px, transparent 1px) 0 0 / 28px 28px, linear-gradient(rgb(255 255 255 / 6%) 1px, transparent 1px) 0 0 / 28px 28px; mask-image: linear-gradient(90deg, transparent, #000) }
.cat { position: relative; display: grid; place-items: center; width: 70px; height: 70px; border-radius: 18px; background: #fff; box-shadow: 0 10px 26px rgb(0 0 0 / 35%) }
.cat img { width: 52px }
.name { position: relative; display: grid; gap: 11px }
.name img { height: 23px; width: auto }
.name span { font: 700 16.5px/1 Fira, sans-serif; color: #f3c3d6 }
</style><div class="card"><div class="grid"></div><div class="cat"><img src="${data("public/brand/mark.svg", "image/svg+xml")}"></div><div class="name"><img src="${data("public/brand/wordmark-light.png", "image/png")}"><span>${t.tagline}</span></div></div>`;

const font = "font-family:'Fira Sans','Segoe UI',Helvetica,Arial,sans-serif;";
const link = (href, text) => `<a href="${href}" style="${font}color:#bf5582;text-decoration:none;font-weight:600;">${text}</a>`;
const dot = `<span style="color:#d9a3b9;">&nbsp;&nbsp;&bull;&nbsp;&nbsp;</span>`;
const signature = (lang, image) => {
  const t = copy[lang];
  return `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:separate;width:100%;max-width:500px;${font}">
  <tr><td style="padding:0 0 14px 0;"><a href="${origin}${t.home}" style="text-decoration:none;"><img src="${image}" width="500" alt="The Meowpany. ${t.tagline}" style="display:block;border:0;width:100%;max-width:500px;height:auto;border-radius:16px;"></a></td></tr>
  <tr><td style="padding:0 0 4px 0;${font}font-size:15px;line-height:22px;font-weight:700;color:#c15f8a;">${t.first}</td></tr>
  <tr><td style="padding:0 0 12px 0;${font}font-size:13px;line-height:20px;color:#857e88;">${t.line}</td></tr>
  <tr><td style="padding:0 0 14px 0;${font}font-size:13px;line-height:24px;">${link(`${origin}${t.home}`, "meowpany.us.ci")}${dot}${link(whatsappLink(t.hello).replaceAll("&", "&amp;"), `WhatsApp&nbsp;${site.whatsappDisplay.replaceAll(" ", "&nbsp;")}`)}${dot}${link(site.linkedin, "LinkedIn")}</td></tr>
  <tr><td><table cellpadding="0" cellspacing="0" border="0" role="presentation"><tr>
    <td bgcolor="#b14d78" style="background:#b14d78;border-radius:10px;"><a href="${origin}${t.bookPath}" style="display:inline-block;padding:10px 18px;${font}font-size:13px;line-height:18px;font-weight:700;color:#ffffff;text-decoration:none;">${t.book}</a></td>
    <td style="width:10px;font-size:0;">&nbsp;</td>
    <td style="border:1px solid #d9a3b9;border-radius:10px;"><a href="${origin}${t.workPath}" style="display:inline-block;padding:9px 18px;${font}font-size:13px;line-height:18px;font-weight:700;color:#bf5582;text-decoration:none;">${t.work}</a></td>
  </tr></table></td></tr>
</table>`;
};

const out = join(root, "integrations", "email");
const temp = mkdtempSync(join(tmpdir(), "signature-"));
mkdirSync(out, { recursive: true });
for (const lang of ["es", "en"]) {
  const page = join(temp, `${lang}.html`);
  const shot = join(temp, `${lang}.png`);
  writeFileSync(page, header(copy[lang]));
  execFileSync(browser, ["--headless=new", "--hide-scrollbars", "--force-device-scale-factor=3", "--default-background-color=00000000", "--window-size=500,112", "--virtual-time-budget=2000", `--screenshot=${shot}`, pathToFileURL(page).href], { stdio: "ignore" });
  const info = await sharp(shot).extract({ left: 0, top: 0, width: 1500, height: 336 }).png({ palette: true, quality: 92, effort: 10 }).toFile(join(root, "public", "brand", `email-${lang}.png`));
  console.log(`email-${lang}.png ${Math.round(info.size / 1024)} KB`);
  writeFileSync(join(out, `${lang}.html`), signature(lang, `${origin}/brand/email-${lang}.png`) + "\n");
}

const block = (lang, title) => `<section><h2>${title}</h2><div class="paper"><div id="${lang}">${signature(lang, `../../public/brand/email-${lang}.png`)}</div></div><button data-copy="${lang}">Copiar esta firma</button></section>`;
writeFileSync(join(out, "index.html"), `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Firma de correo · The Meowpany</title>
<style>body{margin:0;padding:40px 20px;background:#f6f3f5;color:#2b282d;font:16px/1.6 system-ui,sans-serif}main{max-width:1180px;margin:auto}h1{margin:0 0 8px}.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,460px),1fr));gap:28px;margin-top:28px}.paper{padding:28px;border-radius:16px;background:#fff}body.dark .paper{background:#1c1b1f}button{margin-top:14px;padding:12px 20px;border:0;border-radius:12px;background:#b14d78;color:#fff;font:600 15px system-ui;cursor:pointer}.plain{background:#fff;color:#2b282d;border:1px solid #ddd}ol{max-width:60ch}</style>
<main><h1>Firma de correo</h1><p>Copie una y péguela en Gmail: <b>Configuración → Ver toda la configuración → Firma → Crear</b>, y guarde los cambios al final de la página.</p><button class="plain" data-dark>Ver sobre fondo oscuro</button><div class="cols">${block("es", "Español")}${block("en", "English")}</div></main>
<script>
document.querySelector("[data-dark]").onclick = () => document.body.classList.toggle("dark");
document.querySelectorAll("[data-copy]").forEach((button) => button.onclick = async () => {
  const lang = button.dataset.copy;
  // What is pasted points at the published image, not at the local file.
  const html = document.getElementById(lang).innerHTML.replace("../../public/brand/", "${origin}/brand/");
  const holder = document.createElement("div"); holder.innerHTML = html; document.body.append(holder);
  const range = document.createRange(); range.selectNodeContents(holder);
  const selection = getSelection(); selection.removeAllRanges(); selection.addRange(range);
  document.execCommand("copy"); selection.removeAllRanges(); holder.remove();
  button.textContent = "Copiada"; setTimeout(() => button.textContent = "Copiar esta firma", 2000);
});
</script></html>
`);
