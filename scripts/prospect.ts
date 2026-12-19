// Audits a list of business websites with the same check as the site's free audit and writes a
// spreadsheet with the best prospects first and a first message ready for each one.
//
//   PAGESPEED_KEY=... npm run prospect -- sites.txt [--lang en] [--out prospects.csv]
//
// sites.txt has one business per line: "Name, address" or just the address. The key is a free Google
// PageSpeed Insights key (docs/en/operations.md explains how to get one); without it Google allows very
// few audits a day. Each audit takes 15-40 seconds.
import { readFileSync, writeFileSync } from "node:fs";

import { runAudit } from "../src/domain/audit.ts";
import { parseTargets, rank, toCsv, type Row } from "../src/ops/prospect.ts";

const args = process.argv.slice(2);
const option = (name: string) => {
  const at = args.indexOf(`--${name}`);
  return at === -1 ? undefined : args.splice(at, 2)[1];
};
const lang = option("lang") === "en" ? "en" : "es";
const out = option("out") ?? `prospectos-${new Date().toISOString().slice(0, 10)}.csv`;
const file = args[0];
if (!file) {
  console.error("Uso / Usage: npm run prospect -- sitios.txt [--lang en] [--out archivo.csv]");
  process.exit(1);
}
const key = process.env.PAGESPEED_KEY ?? "";
if (!key) console.warn("Sin PAGESPEED_KEY: Google limita mucho las consultas / Without PAGESPEED_KEY Google allows very few audits.\n");

const targets = parseTargets(readFileSync(file, "utf8"));
console.log(`${targets.length} sitios / sites`);
const rows: Row[] = [];
// Two at a time: faster than one by one and well within PageSpeed's limits.
const queue = [...targets];
await Promise.all(
  [0, 1].map(async () => {
    for (let target = queue.shift(); target; target = queue.shift()) {
      try {
        const report = await runAudit(target.url, lang, key, AbortSignal.timeout(120_000));
        rows.push({ target, report });
        console.log(`✓ ${report.score.toString().padStart(3)}  ${target.url}`);
      } catch (error) {
        rows.push({ target, error: (error as Error).message });
        console.log(`✗      ${target.url}  ${(error as Error).message}`);
      }
      // Keep the CSV current, so stopping halfway still leaves a usable file.
      writeFileSync(out, toCsv(rows, lang));
    }
  }),
);
writeFileSync(out, toCsv(rows, lang));
const best = rank(rows).filter((row) => row.report).slice(0, 5).map((row) => row.target.name);
console.log(`\n${out}${best.length ? `\nPrimeros / Top: ${best.join(", ")}` : ""}`);
