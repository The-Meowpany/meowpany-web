// Draws the certificate on an A4 page and wraps it in a PDF. Drawn by the phone, so the server never
// handles the document, with the fonts of the page: any name the phone can show comes out right.
import type { Sheet } from "./certificate.ts";
import { imagePdf } from "./pdf.ts";

// A4 at 150 dots per inch: sharp when printed, and light enough for an old phone.
const W = 1240;
const H = 1754;
const INK = "#2b282d";
const MUTED = "#6b666e";
const BRAND = "#ca678e";
const DISPLAY = '"Fira Sans", system-ui, sans-serif';
const TEXT = '"Inter Variable", system-ui, sans-serif';

const image = (src: string) => new Promise<HTMLImageElement | null>((resolve) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => resolve(null);
  img.src = src;
});

/** Writes centred text in as many lines as it needs, shrinking it if it passes `lines`. Returns the next y. */
function centred(g: CanvasRenderingContext2D, text: string, y: number, size: number, weight: number, family: string, color: string, lines = 2, width = W - 280): number {
  let rows: string[] = [];
  for (; ; size -= 2) {
    g.font = `${weight} ${size}px ${family}`;
    rows = [];
    let row = "";
    for (const word of text.split(" ")) {
      const next = row ? `${row} ${word}` : word;
      if (row && g.measureText(next).width > width) { rows.push(row); row = word; } else row = next;
    }
    rows.push(row);
    if (size <= 20 || (rows.length <= lines && rows.every((r) => g.measureText(r).width <= width))) break;
  }
  g.fillStyle = color;
  g.textAlign = "center";
  for (const row of rows) { g.fillText(row, W / 2, y); y += size * 1.22; }
  return y;
}

export async function certificatePdf(sheet: Sheet, lang: string): Promise<Blob> {
  await Promise.all([`700 60px ${DISPLAY}`, `800 60px ${DISPLAY}`, `600 30px ${TEXT}`].map((font) => document.fonts.load(font, sheet.name))).catch(() => {});
  const canvas = Object.assign(document.createElement("canvas"), { width: W, height: H });
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "#e4e1e4";
  g.lineWidth = 2;
  g.strokeRect(60, 60, W - 120, H - 120);
  g.fillStyle = BRAND;
  g.fillRect(60, 60, W - 120, 12);

  if (sheet.mark) {
    g.save();
    g.translate(W / 2, H / 2 - 60);
    g.rotate(-Math.PI / 5);
    g.font = `800 ${Math.min(190, 1250 / (sheet.mark.length * 0.64))}px ${DISPLAY}`;
    g.fillStyle = "rgb(202 103 142 / 14%)";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(sheet.mark, 0, 0);
    g.restore();
  }

  const logos = (await Promise.all(["/brand/mark.svg", "/brand/wordmark-dark.png", ...sheet.logos].map((src) => image(src)))).filter((img) => img !== null);
  const boxes = logos.map((img, i) => { const scale = Math.min((i === 1 ? 46 : 86) / img.height, 280 / img.width); return { img, w: img.width * scale, h: img.height * scale }; });
  let x = (W - boxes.reduce((sum, box) => sum + box.w, 60 * (boxes.length - 1) - 38)) / 2;
  // The mark and the wordmark are one logo, so they sit closer.
  boxes.forEach(({ img, w, h }, i) => { g.drawImage(img, x, 190 - h / 2, w, h); x += w + (i === 0 ? 22 : 60); });

  let y = centred(g, sheet.heading, 385, 68, 800, DISPLAY, INK);
  g.fillStyle = BRAND;
  g.fillRect(W / 2 - 40, y - 45, 80, 7);
  y = centred(g, sheet.given, y + 65, 32, 400, TEXT, MUTED);
  y = centred(g, sheet.name, y + 58, 74, 700, DISPLAY, INK);
  y = centred(g, sheet.took, y + 10, 32, 400, TEXT, MUTED);
  y = centred(g, sheet.title, y + 45, 50, 700, DISPLAY, INK, 3);

  g.textAlign = "left";
  const top = Math.max(y + 60, 1000);
  g.fillStyle = "#e4e1e4";
  g.fillRect(140, top - 50, W - 280, 2);
  sheet.cells.forEach(([label, value], i) => {
    const cx = i % 2 ? W / 2 + 20 : 140;
    const cy = top + Math.floor(i / 2) * 105;
    g.fillStyle = MUTED;
    g.font = `400 24px ${TEXT}`;
    g.fillText(label, cx, cy + 10);
    g.fillStyle = INK;
    for (let size = 31; ; size -= 1) {
      g.font = `600 ${size}px ${TEXT}`;
      if (size <= 14 || g.measureText(value).width <= W / 2 - 170) break;
    }
    g.fillText(value, cx, cy + 50);
  });

  const side = 210;
  const unit = Math.floor(side / (sheet.qr.length + 8)) || 1;
  const size = unit * sheet.qr.length;
  const qx = 140;
  const qy = H - 130 - size;
  g.fillStyle = "#ffffff";
  g.fillRect(qx - unit * 4, qy - unit * 4, size + unit * 8, size + unit * 8);
  g.fillStyle = INK;
  sheet.qr.forEach((row, r) => row.forEach((on, c) => { if (on) g.fillRect(qx + c * unit, qy + r * unit, unit, unit); }));
  const tx = qx + size + 50;
  g.fillStyle = INK;
  g.font = `700 36px ${DISPLAY}`;
  g.fillText(sheet.status, tx, qy + 40);
  g.font = `600 28px ${TEXT}`;
  g.fillText(sheet.code, tx, qy + 88);
  g.fillStyle = MUTED;
  g.font = `400 23px ${TEXT}`;
  g.fillText(sheet.scan, tx, qy + 130);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
  if (!blob) throw new Error("The page could not be drawn");
  const lines = [sheet.heading, sheet.given, sheet.name, sheet.took, sheet.title, ...sheet.cells.map(([label, value]) => `${label}: ${value}`), sheet.status, sheet.statusText, sheet.code, sheet.verifyUrl];
  return imagePdf(new Uint8Array(await blob.arrayBuffer()), { width: W, height: H }, lines, `${sheet.heading}: ${sheet.title}`, lang);
}
