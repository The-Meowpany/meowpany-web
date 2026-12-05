// The sample year behind POOLPA's demonstration: the same total returned two ways.

const SEASONS = [0.35, 0.1, -0.25, -0.55, -0.7, -0.45, -0.15, 0.15, -0.3, 0.2, 0.65, 0.95];
const SHARE = 0.18;
const TIGHT = 0.3;

export function year(swing: number, mode: "fixed" | "pace") {
  const amount = Math.min(1, Math.max(0, swing));
  const sales = SEASONS.map((s) => 1 + s * amount);
  const total = sales.reduce((a, b) => a + b, 0) * SHARE;
  const pay = sales.map((s) => (mode === "fixed" ? total / 12 : s * SHARE));
  const load = pay.map((p, i) => p / sales[i]);
  return { sales, pay, tight: load.map((l) => l > TIGHT), worst: Math.max(...load) };
}
