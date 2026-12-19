// A badge, drawn like an enamelled pin: bevelled metal, engraved enamel and lettering around the rim.
import { arcText, type Context, DISPLAY, loadImage, ready, rosette } from "./draw.ts";
import { icons, type IconName } from "./icons.ts";
import { themeOf } from "./themes.ts";

export type Badge = { title: string; organizer: string; theme: string; icon: string; locked?: boolean; special?: boolean };
const TAU = Math.PI * 2;
const RAINBOW = ["#ff9ec7", "#ffd48a", "#b9f7c5", "#8fd8ff", "#c4a8ff", "#ff9ec7"];

export const loadIcon = (name: string, color: string, width = 1.6) => {
  const body = icons[name as IconName] ?? icons.box;
  return loadImage(`data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="384" height="384" viewBox="0 0 24 24" fill="none" color="${color}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`)}`);
};

function outline(g: Context, r: number, lobes: number, depth: number) {
  g.beginPath();
  for (let i = 0; i <= 360; i++) {
    const a = (i / 360) * TAU - Math.PI / 2;
    const radius = r * (1 - depth + depth * Math.cos(lobes * (a + Math.PI / 2)));
    g[i ? "lineTo" : "moveTo"](Math.cos(a) * radius, Math.sin(a) * radius);
  }
  g.closePath();
}

/** Metal seen under a light: the tones repeat around the rim. */
function metal(g: Context, r: number, tones: readonly string[], turn = -0.8) {
  const stops = [...tones, ...tones, tones[0]];
  const conic = typeof g.createConicGradient === "function";
  const gradient = conic ? g.createConicGradient(turn, 0, 0) : g.createLinearGradient(-r, -r, r, r);
  stops.forEach((tone, i) => gradient.addColorStop(i / (stops.length - 1), tone));
  return gradient;
}

const disc = (g: Context, r: number) => { g.beginPath(); g.arc(0, 0, r, 0, TAU); };

export async function drawBadge(g: Context, x: number, y: number, r: number, badge: Badge) {
  const base = themeOf(badge.theme);
  const theme = badge.locked
    ? { ...base, deep: "#c9c5ca", main: "#dedbdf", light: "#a7a2a9", metal: ["#f4f2f4", "#d9d5da", "#b9b4bb", "#e9e6ea", "#cbc6cc"] }
    : badge.special ? { ...base, deep: "#1d1233", main: "#4d2c78", light: "#ffe3f3", lobes: 18, depth: 0.04, metal: RAINBOW } : base;
  g.save();
  g.translate(x, y);
  g.lineJoin = "round";

  g.save();
  if (!badge.locked) { g.shadowColor = "rgb(20 8 16 / 38%)"; g.shadowBlur = r * 0.12; g.shadowOffsetY = r * 0.05; }
  outline(g, r * 0.95, theme.lobes, theme.depth);
  g.fillStyle = metal(g, r, theme.metal);
  g.fill();
  g.restore();
  // A lit upper edge and a shaded lower one give the rim its thickness.
  const bevel = g.createLinearGradient(0, -r, 0, r);
  bevel.addColorStop(0, "rgb(255 255 255 / 85%)");
  bevel.addColorStop(0.5, "rgb(255 255 255 / 0%)");
  bevel.addColorStop(1, "rgb(0 0 0 / 45%)");
  outline(g, r * 0.938, theme.lobes, theme.depth);
  g.strokeStyle = bevel;
  g.lineWidth = r * 0.022;
  g.stroke();

  disc(g, r * 0.835);
  g.fillStyle = metal(g, r, [...theme.metal].reverse(), 2.2);
  g.fill();
  disc(g, r * 0.81);
  g.fillStyle = theme.deep;
  g.fill();

  // Lettering band
  g.fillStyle = theme.light;
  const font = `700 SIZE ${DISPLAY}`;
  arcText(g, badge.title.toLocaleUpperCase(), 0, 0, r * 0.695, r * 0.125, font, true, 3.5);
  g.globalAlpha = 0.85;
  arcText(g, badge.organizer.toLocaleUpperCase(), 0, 0, r * 0.695, r * 0.088, `600 SIZE ${DISPLAY}`, false, 1.75);
  g.globalAlpha = 1;
  for (const side of [-1, 1]) {
    g.save();
    g.rotate(side * 2.02);
    g.translate(0, -r * 0.695);
    g.rotate(Math.PI / 4);
    g.fillRect(-r * 0.02, -r * 0.02, r * 0.04, r * 0.04);
    g.restore();
  }

  // Enamel centre
  disc(g, r * 0.585);
  g.fillStyle = metal(g, r, theme.metal, 1);
  g.fill();
  disc(g, r * 0.555);
  const enamel = g.createRadialGradient(-r * 0.15, -r * 0.22, r * 0.04, 0, 0, r * 0.62);
  enamel.addColorStop(0, theme.light);
  enamel.addColorStop(0.38, theme.main);
  enamel.addColorStop(1, theme.deep);
  g.fillStyle = enamel;
  g.fill();
  g.save();
  g.clip();
  g.lineWidth = Math.max(0.5, r * 0.0035);
  rosette(g, 0, 0, r * 0.62, `${badge.title}${badge.icon}`, badge.locked ? "rgb(255 255 255 / 26%)" : "rgb(255 255 255 / 20%)", 3);
  if (badge.special && typeof g.createConicGradient === "function") {
    g.globalCompositeOperation = "soft-light";
    g.fillStyle = metal(g, r, RAINBOW, 0.4);
    g.fillRect(-r, -r, 2 * r, 2 * r);
    g.globalCompositeOperation = "source-over";
  }
  // Gloss
  const gloss = g.createLinearGradient(0, -r * 0.56, 0, r * 0.1);
  gloss.addColorStop(0, "rgb(255 255 255 / 42%)");
  gloss.addColorStop(1, "rgb(255 255 255 / 0%)");
  g.beginPath();
  g.ellipse(0, -r * 0.36, r * 0.5, r * 0.3, 0, 0, TAU);
  g.fillStyle = gloss;
  g.fill();
  g.restore();

  const size = r * 0.56;
  const [shade, icon] = await Promise.all([loadIcon(badge.icon, badge.locked ? "#ffffff" : theme.deep), loadIcon(badge.icon, badge.locked ? "#8f8a92" : "#ffffff")]);
  if (shade) { g.globalAlpha = 0.75; g.drawImage(shade, -size / 2, -size / 2 + r * 0.02, size, size); g.globalAlpha = 1; }
  if (icon) g.drawImage(icon, -size / 2, -size / 2, size, size);
  g.restore();
}

export async function badgeCanvas(badge: Badge, pixels: number): Promise<HTMLCanvasElement> {
  await ready(badge.title);
  const canvas = Object.assign(document.createElement("canvas"), { width: pixels, height: pixels });
  await drawBadge(canvas.getContext("2d")!, pixels / 2, pixels / 2, pixels * 0.47, badge);
  return canvas;
}
