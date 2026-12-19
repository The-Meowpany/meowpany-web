// Checks the news posts before they are published: both languages present, frontmatter complete, icons
// that exist and lengths search engines won't cut. CI runs it on every pull request, so a post written
// on the GitHub website or with `npm run new:post` is checked without anyone reviewing the code.
//
//   npm run check:content
//
// Errors fail the run; warnings are printed and don't.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { checkPairs, checkPost, checkSlugs, parseFrontmatter, slugify, type Finding, type Lang } from "../src/ops/post.ts";

const root = join(import.meta.dirname, "..", "src", "content", "news");
const icons = new Set(readdirSync(join(import.meta.dirname, "..", "node_modules", "lucide-static", "icons")).map((name) => name.replace(/\.svg$/, "")));
const list = (lang: Lang) => readdirSync(join(root, lang)).filter((name) => name.endsWith(".md")).sort();

const files = { es: list("es"), en: list("en") };
const findings: Finding[] = [...checkPairs(files.es, files.en)];
for (const lang of ["es", "en"] as const) {
  const slugs: { file: string; slug: string }[] = [];
  for (const name of files[lang]) {
    const file = `news/${lang}/${name}`;
    const text = readFileSync(join(root, lang, name), "utf8");
    findings.push(...checkPost(file, text, lang, icons));
    if (name !== slugify(name.replace(/\.md$/, "")) + ".md") findings.push({ level: "error", file, message: "File names may only have lowercase letters, numbers and dashes" });
    const data = parseFrontmatter(text)?.data;
    slugs.push({ file, slug: (lang === "es" && data?.slug) || name.replace(/\.md$/, "") });
  }
  findings.push(...checkSlugs(slugs));
}

for (const finding of findings) {
  const line = `${finding.file}: ${finding.message}`;
  // GitHub Actions shows these as annotations on the pull request.
  if (process.env.GITHUB_ACTIONS) console.log(`::${finding.level} file=src/content/${finding.file}::${finding.message}`);
  else console.log(`${finding.level === "error" ? "✗" : "!"} ${line}`);
}
const errors = findings.filter((f) => f.level === "error").length;
console.log(`${files.es.length} posts checked: ${errors} errors, ${findings.length - errors} warnings.`);
process.exit(errors ? 1 : 0);
