// Prospecting without anyone writing each message: runs the site's own free audit (src/domain/audit.ts)
// over a list of business websites and ranks them by how much a new site would help, with a first message
// filled in from each result. Used by `npm run prospect`; nothing here ships with the site.
import { normalizeUrl, type Report } from "../domain/audit.ts";

export type Target = { name: string; url: string };
export type Row = { target: Target; report?: Report; error?: string };
type Lang = "es" | "en";

/**
 * One business per line: just the address, or "name, address" (a semicolon or tab works too). Blank
 * lines and lines starting with # are skipped, and the same site is only kept once.
 */
export function parseTargets(text: string): Target[] {
  const seen = new Set<string>();
  const targets: Target[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const parts = line.split(/[,;\t]/).map((part) => part.trim()).filter(Boolean);
    const address = parts.findLast((part) => normalizeUrl(part) !== null);
    const url = address ? normalizeUrl(address) : null;
    if (!url) continue;
    const key = new URL(url).hostname.replace(/^www\./, "");
    if (seen.has(key)) continue;
    seen.add(key);
    const name = parts.filter((part) => part !== address).join(" ") || key;
    targets.push({ name, url });
  }
  return targets;
}

/**
 * How much there is to gain, from 0 to 100: the points the site is missing, with performance and SEO
 * (what costs a small business visits and sales) counting double.
 */
export function opportunity(report: Report): number {
  const weights: Record<string, number> = { performance: 2, seo: 2, accessibility: 1, "best-practices": 1 };
  let total = 0;
  let max = 0;
  for (const [key, score] of Object.entries(report.categories)) {
    const weight = weights[key] ?? 1;
    total += (100 - score) * weight;
    max += 100 * weight;
  }
  return max ? Math.round((total / max) * 100) : 0;
}

/** Best prospects first; sites that couldn't be measured go last. */
export function rank(rows: Row[]): Row[] {
  return [...rows].sort((a, b) => (b.report ? opportunity(b.report) : -1) - (a.report ? opportunity(a.report) : -1));
}

const SITE = "https://meowpany.us.ci";
export const auditLink = (url: string, lang: Lang) => `${SITE}${lang === "es" ? "/auditoria/" : "/en/audit/"}?url=${encodeURIComponent(url)}`;

const MESSAGE = {
  es: "Hola, {name}. Revisamos {site} desde un celular y obtuvo {score} de 100. Lo que más le resta: {issue}. El informe completo, con cada corrección ordenada por impacto, está acá y es gratis:\n{link}\n\nSi le sirve, le mostramos una primera versión mejorada en 24 horas, sin costo.",
  en: "Hi {name}. We checked {site} on a phone and it scored {score} out of 100. What costs it the most: {issue}. The full report, with every fix ranked by impact, is free here:\n{link}\n\nIf it helps, we can show you an improved first version within 24 hours, at no cost.",
};

/** A first message for one prospect, built only from its audit. */
export function message(row: Row, lang: Lang): string {
  if (!row.report) return "";
  const issue = row.report.fixes[0]?.title ?? (lang === "es" ? "nada grave, pero hay margen" : "nothing serious, but there is room to improve");
  return MESSAGE[lang]
    .replace("{name}", row.target.name)
    .replace("{site}", new URL(row.target.url).hostname.replace(/^www\./, ""))
    .replace("{score}", String(row.report.score))
    .replace("{issue}", issue.replace(/\.$/, "").replace(/^./, (first) => first.toLowerCase()))
    .replace("{link}", auditLink(row.target.url, lang));
}

const cell = (value: string | number) => {
  const text = String(value);
  // Quoted when needed, and a leading = + - @ is neutralised so a spreadsheet never runs it as a formula.
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return /[",\n;]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

const HEADERS = {
  es: ["Oportunidad", "Nombre", "Sitio", "Puntaje", "Rendimiento", "Accesibilidad", "Buenas prácticas", "SEO", "Problema principal", "Informe", "Mensaje sugerido", "Error"],
  en: ["Opportunity", "Name", "Site", "Score", "Performance", "Accessibility", "Best practices", "SEO", "Main issue", "Report", "Suggested message", "Error"],
};

/** A CSV that opens in Google Sheets or Excel, best prospects first. */
export function toCsv(rows: Row[], lang: Lang): string {
  const lines = [HEADERS[lang].map(cell).join(",")];
  for (const row of rank(rows)) {
    const r = row.report;
    const c = r?.categories ?? {};
    lines.push(
      [r ? opportunity(r) : "", row.target.name, row.target.url, r?.score ?? "", c.performance ?? "", c.accessibility ?? "", c["best-practices"] ?? "", c.seo ?? "", r?.fixes[0]?.title ?? "", r ? auditLink(row.target.url, lang) : "", message(row, lang), row.error ?? ""]
        .map(cell)
        .join(","),
    );
  }
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}
