// The certificate, A4 landscape. The page shows this same drawing and the PDF contains it, so they match.
import type { Sheet } from "../certificate.ts";
import { drawBadge } from "./badge.ts";
import { BODY, type Context, DISPLAY, fit, loadImage, ready, rosette, roundRect, SERIF, spaced, weave } from "./draw.ts";
import { themeOf } from "./themes.ts";

export const WIDTH = 1754;
export const HEIGHT = 1240;
const PANEL = 560;
const LEFT = PANEL + 104;
const ROOM = WIDTH - LEFT - 104;
const INK = "#231f26";
const MUTED = "#6b646f";

function qrCode(g: Context, qr: boolean[][], x: number, y: number, side: number, color: string) {
  // Neighbouring modules share whole pixels, so no hairlines show between them.
  const scale = g.getTransform().a;
  const at = (i: number) => Math.round(((side * i) / qr.length) * scale) / scale;
  g.fillStyle = color;
  qr.forEach((row, r) => row.forEach((on, c) => { if (on) g.fillRect(x + at(c), y + at(r), at(c + 1) - at(c), at(r + 1) - at(r)); }));
}

async function panel(g: Context, sheet: Sheet, brand: (HTMLImageElement | null)[]) {
  const theme = themeOf(sheet.theme);
  g.save();
  g.beginPath();
  g.rect(0, 0, PANEL, HEIGHT);
  g.clip();
  const fill = g.createLinearGradient(0, 0, PANEL, HEIGHT);
  fill.addColorStop(0, theme.main);
  fill.addColorStop(0.55, theme.deep);
  fill.addColorStop(1, theme.deep);
  g.fillStyle = fill;
  g.fillRect(0, 0, PANEL, HEIGHT);
  g.lineWidth = 1;
  g.globalAlpha = 0.17;
  rosette(g, PANEL / 2, 515, 560, sheet.code, theme.light, 4);
  g.globalAlpha = 0.14;
  weave(g, -20, 850, PANEL + 40, 420, sheet.code, theme.light, 34);
  g.globalAlpha = 1;
  const glow = g.createRadialGradient(PANEL / 2, 515, 0, PANEL / 2, 515, 430);
  glow.addColorStop(0, "rgb(255 255 255 / 20%)");
  glow.addColorStop(1, "rgb(255 255 255 / 0%)");
  g.fillStyle = glow;
  g.fillRect(0, 0, PANEL, HEIGHT);
  g.restore();

  // A metal edge between the panel and the paper
  const edge = g.createLinearGradient(0, 0, 0, HEIGHT);
  [...theme.metal, theme.metal[0]].forEach((tone, i, all) => edge.addColorStop(i / (all.length - 1), tone));
  g.fillStyle = edge;
  g.fillRect(PANEL - 4, 0, 8, HEIGHT);

  const [mark, word] = brand;
  const markW = mark ? 62 * (mark.width / mark.height) : 0;
  const wordW = word ? 30 * (word.width / word.height) : 0;
  const start = (PANEL - markW - wordW - 16) / 2;
  if (mark) g.drawImage(mark, start, 92, markW, 62);
  if (word) g.drawImage(word, start + markW + 16, 109, wordW, 30);

  await drawBadge(g, PANEL / 2, 515, 222, { title: sheet.title, organizer: sheet.organizer, theme: sheet.theme, icon: sheet.icon });

  const side = 148;
  roundRect(g, 76, 968, side + 36, side + 36, 14);
  g.fillStyle = "#ffffff";
  g.fill();
  qrCode(g, sheet.qr, 94, 986, side, "#17131a");
  const x = 76 + side + 36 + 28;
  g.textAlign = "left";
  g.fillStyle = "#ffffff";
  g.font = `700 30px ${DISPLAY}`;
  g.fillText(sheet.status, x, 1006);
  g.font = `600 22px ${BODY}`;
  const half = sheet.code.slice(0, 9);
  g.fillText(half, x, 1046);
  g.fillText(sheet.code.slice(10), x, 1076);
  g.fillStyle = theme.light;
  const note = fit(g, sheet.scan, PANEL - x - 50, 3, 18, `400 SIZE ${BODY}`, 14);
  note.rows.forEach((row, i) => g.fillText(row, x, 1110 + i * 22));
}

function stamp(g: Context, text: string, color: string) {
  g.save();
  g.translate(WIDTH - 262, 168);
  g.rotate(-0.09);
  g.globalAlpha = 0.9;
  g.font = `800 40px ${DISPLAY}`;
  let width = 0;
  for (const char of text) width += g.measureText(char).width + 7;
  g.strokeStyle = color;
  g.lineWidth = 5;
  roundRect(g, -width / 2 - 28, -46, width + 49, 78, 12);
  g.stroke();
  g.lineWidth = 1.5;
  roundRect(g, -width / 2 - 20, -38, width + 33, 62, 7);
  g.stroke();
  g.fillStyle = color;
  spaced(g, text, -width / 2, 7, 7);
  g.restore();
}

export async function drawCertificate(sheet: Sheet, pixels: number, assets = "/brand"): Promise<HTMLCanvasElement> {
  const [, mark, word, ...logos] = await Promise.all([ready(sheet.name), loadImage(`${assets}/mark.svg`), loadImage(`${assets}/wordmark-light.png`), ...sheet.logos.map(loadImage)]);
  const theme = themeOf(sheet.theme);
  const scale = pixels / WIDTH;
  const canvas = Object.assign(document.createElement("canvas"), { width: pixels, height: Math.round(HEIGHT * scale) });
  const g = canvas.getContext("2d")!;
  g.scale(scale, scale);
  g.fillStyle = "#fffdfa";
  g.fillRect(0, 0, WIDTH, HEIGHT);

  // Engraved ground of the paper
  g.save();
  g.beginPath();
  g.rect(PANEL, 0, WIDTH - PANEL, HEIGHT);
  g.clip();
  g.lineWidth = 1;
  g.globalAlpha = 0.13;
  rosette(g, WIDTH - 30, HEIGHT - 20, 520, `${sheet.code}p`, theme.main, 4);
  g.globalAlpha = 0.1;
  weave(g, PANEL, -140, WIDTH - PANEL, 300, `${sheet.code}t`, theme.main, 24);
  g.restore();

  // Frame, with a line of microprint
  g.strokeStyle = theme.main;
  g.lineWidth = 1.5;
  g.globalAlpha = 0.55;
  g.strokeRect(PANEL + 44, 44, WIDTH - PANEL - 88, HEIGHT - 88);
  g.globalAlpha = 0.6;
  g.fillStyle = theme.main;
  g.font = `500 8px ${BODY}`;
  g.textAlign = "left";
  const print = `THE MEOWPANY · ${sheet.code} · `;
  const each = g.measureText(print).width;
  const fits = Math.floor((WIDTH - PANEL - 104) / each);
  for (const y of [59, HEIGHT - 53]) for (let i = 0; i < fits; i++) g.fillText(print, PANEL + 52 + i * ((WIDTH - PANEL - 104) / fits), y);
  g.globalAlpha = 1;

  await panel(g, sheet, [mark, word]);

  // Heading
  g.fillStyle = theme.main;
  g.font = `700 27px ${DISPLAY}`;
  let y = 210;
  spaced(g, sheet.kind.toLocaleUpperCase(), LEFT, y, 6);
  g.fillStyle = INK;
  const heading = fit(g, sheet.heading, ROOM, 2, 62, `400 SIZE ${SERIF}`, 40);
  g.font = `400 ${heading.size}px ${SERIF}`;
  y += 66;
  for (const row of heading.rows) { g.fillText(row, LEFT, y); y += heading.size * 1.02; }

  // The name is the largest thing on the page
  g.font = `400 27px ${BODY}`;
  g.fillStyle = MUTED;
  y = Math.max(y + 46, 412);
  g.fillText(sheet.given, LEFT, y);
  const name = fit(g, sheet.name, ROOM, 2, 128, `italic 400 SIZE ${SERIF}`, 48);
  g.font = `italic 400 ${name.size}px ${SERIF}`;
  g.fillStyle = theme.deep;
  y += name.size * 0.98;
  for (const row of name.rows) { g.fillText(row, LEFT - 4, y); y += name.size * 0.95; }
  y -= name.size * 0.95;
  const rule = g.createLinearGradient(LEFT, 0, LEFT + ROOM, 0);
  rule.addColorStop(0, theme.main);
  rule.addColorStop(1, "rgb(255 255 255 / 0%)");
  g.fillStyle = rule;
  g.fillRect(LEFT, y + name.size * 0.32, ROOM, 3);
  y += name.size * 0.32 + 58;
  g.fillStyle = MUTED;
  g.font = `400 27px ${BODY}`;
  g.fillText(sheet.took, LEFT, y);
  const title = fit(g, sheet.title, ROOM, 2, 52, `700 SIZE ${DISPLAY}`, 30);
  g.font = `700 ${title.size}px ${DISPLAY}`;
  g.fillStyle = INK;
  y += title.size * 1.2;
  for (const row of title.rows) { g.fillText(row, LEFT, y); y += title.size * 1.12; }

  // Details in columns
  const columns = sheet.cells.length > 4 ? 3 : 2;
  const wide = ROOM / columns;
  const rows = Math.ceil(sheet.cells.length / columns);
  const bottom = logos.some(Boolean) ? HEIGHT - 240 : HEIGHT - 140;
  const top = Math.max(y + 22, bottom - rows * 96 + 20);
  sheet.cells.forEach(([label, value], i) => {
    const x = LEFT + (i % columns) * wide;
    const cy = top + Math.floor(i / columns) * 96;
    g.fillStyle = theme.main;
    g.font = `700 17px ${DISPLAY}`;
    spaced(g, label.toLocaleUpperCase(), x, cy, 2.2);
    g.fillStyle = INK;
    const cell = fit(g, value, wide - 26, 1, 26, `600 SIZE ${BODY}`, 14);
    g.font = `600 ${cell.size}px ${BODY}`;
    cell.rows.slice(0, 2).forEach((row, n) => g.fillText(row, x, cy + 36 + n * cell.size * 1.15));
  });
  let x = LEFT;
  for (const logo of logos) {
    if (!logo) continue;
    const k = Math.min(78 / logo.height, Math.min(260, (ROOM + 48) / logos.filter(Boolean).length - 48) / logo.width);
    g.drawImage(logo, x, HEIGHT - 110 - (logo.height * k) / 2 - 24, logo.width * k, logo.height * k);
    x += logo.width * k + 48;
  }
  if (sheet.mark) stamp(g, sheet.mark, "#b3261e");
  return canvas;
}
