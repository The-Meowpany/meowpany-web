// Drawing shared by certificates and badges.
export type Context = CanvasRenderingContext2D;
export const DISPLAY = '"Fira Sans", system-ui, sans-serif';
export const BODY = '"Inter Variable", system-ui, sans-serif';
export const SERIF = '"Instrument Serif", Georgia, serif';
const TAU = Math.PI * 2;

/** Numbers from 0 to 1 that are always the same for the same text. */
export function seeded(text: string): () => number {
  let state = 2166136261;
  for (const char of text) state = Math.imul(state ^ char.codePointAt(0)!, 16777619);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const loadImage = (src: string) => new Promise<HTMLImageElement | null>((resolve) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => resolve(null);
  img.src = src;
});

/** Engraved line work, as on banknotes. Its pattern depends on the seed, so each one is different. */
export function rosette(g: Context, x: number, y: number, radius: number, seed: string, color: string, rings = 3) {
  const random = seeded(seed);
  g.save();
  g.translate(x, y);
  g.strokeStyle = color;
  for (let ring = 0; ring < rings; ring++) {
    const size = radius * (1 - (ring * 0.72) / rings);
    const petals = 5 + Math.floor(random() * 9);
    const waves = petals * (2 + Math.floor(random() * 2));
    const swing = 0.1 + random() * 0.14;
    for (let k = 0; k < 14; k++) {
      const turn = (k / 14) * TAU;
      g.beginPath();
      for (let i = 0; i <= 420; i++) {
        const a = (i / 420) * TAU;
        const r = size * (0.8 + swing * Math.sin(petals * a + turn) + 0.05 * Math.sin(waves * a - turn));
        g[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
      }
      g.stroke();
    }
  }
  g.restore();
}

/** Woven bands of waves across a rectangle. */
export function weave(g: Context, x: number, y: number, width: number, height: number, seed: string, color: string, lines = 26) {
  const random = seeded(`${seed}w`);
  const [f1, f2, p1, p2] = [1.4 + random() * 1.4, 3 + random() * 2.5, random() * TAU, random() * TAU];
  g.save();
  g.strokeStyle = color;
  for (let k = 0; k < lines; k++) {
    const shift = (k / lines) * Math.PI;
    g.beginPath();
    for (let i = 0; i <= 220; i++) {
      const t = i / 220;
      const wave = 0.32 * Math.sin(f1 * TAU * t + p1 + shift) + 0.17 * Math.sin(f2 * TAU * t + p2 - shift * 1.6);
      g[i ? "lineTo" : "moveTo"](x + width * t, y + height * (0.5 + wave));
    }
    g.stroke();
  }
  g.restore();
}

/** Text along a circle, shrunk until it fits. `top` reads clockwise above the centre, otherwise below it. */
export function arcText(g: Context, text: string, x: number, y: number, radius: number, size: number, font: string, top: boolean, maxAngle: number) {
  const spacing = 0.09;
  const chars = [...text];
  const measure = () => chars.map((char) => g.measureText(char).width + size * spacing);
  g.font = `${font.replace("SIZE", `${size}px`)}`;
  let widths = measure();
  let total = widths.reduce((a, b) => a + b, 0);
  const least = size * 0.5;
  while (total / radius > maxAngle && size > least) {
    size *= 0.95;
    g.font = font.replace("SIZE", `${size}px`);
    widths = measure();
    total = widths.reduce((a, b) => a + b, 0);
  }
  if (total / radius > maxAngle) {
    while (chars.length > 2 && total / radius > maxAngle) { chars.pop(); chars[chars.length - 1] = "…"; widths = measure(); total = widths.reduce((a, b) => a + b, 0); }
  }
  g.save();
  g.translate(x, y);
  g.textAlign = "center";
  g.textBaseline = "middle";
  let angle = -total / radius / 2;
  chars.forEach((char, i) => {
    const half = widths[i] / radius / 2;
    angle += half;
    g.save();
    g.rotate(top ? angle : -angle);
    g.fillText(char, 0, top ? -radius : radius);
    g.restore();
    angle += half;
  });
  g.restore();
}

/** Breaks text into lines, shrinking it until it fits in `lines`. */
export function fit(g: Context, text: string, width: number, lines: number, size: number, font: string, least = 18) {
  for (; ; size -= 2) {
    g.font = font.replace("SIZE", `${size}px`);
    const rows: string[] = [];
    let row = "";
    for (const word of text.split(" ")) {
      const next = row ? `${row} ${word}` : word;
      if (row && g.measureText(next).width > width) { rows.push(row); row = word; } else row = next;
    }
    rows.push(row);
    if (size <= least || (rows.length <= lines && rows.every((r) => g.measureText(r).width <= width))) return { rows, size };
  }
}

export function spaced(g: Context, text: string, x: number, y: number, gap: number) {
  g.textAlign = "left";
  for (const char of text) { g.fillText(char, x, y); x += g.measureText(char).width + gap; }
  return x - gap;
}

export function roundRect(g: Context, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

let fonts: Promise<unknown> | undefined;
/** Waits for the fonts, but not for long: on a bad connection the system's fonts will do. */
export function ready(sample: string) {
  fonts ??= Promise.all([`800 40px ${DISPLAY}`, `700 40px ${DISPLAY}`, `600 20px ${BODY}`, `400 60px ${SERIF}`, `italic 400 60px ${SERIF}`].map((font) => document.fonts.load(font, sample)));
  return Promise.race([fonts.catch(() => {}), new Promise((resolve) => setTimeout(resolve, 3000))]);
}
