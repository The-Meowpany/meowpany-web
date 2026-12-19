// Starts a news post in both languages by asking a few questions:
//
//   npm run new:post
//
// It writes src/content/news/es/<name>.md and src/content/news/en/<name>.md with the frontmatter filled
// in and a placeholder where the article goes. Write the text there, run `npm run check:content`, and
// open a pull request. Merging it publishes the post.
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline/promises";

import { draftPost, PLACEHOLDER, TOPICS, type Topic } from "../src/ops/post.ts";

const rl = createInterface({ input: process.stdin, output: process.stdout });
const ask = async (question: string, fallback = "") => (await rl.question(fallback ? `${question} [${fallback}]: ` : `${question}: `)).trim() || fallback;
const required = async (question: string) => {
  for (;;) {
    const answer = await ask(question);
    if (answer) return answer;
    console.log("  Este dato es obligatorio / This one is required.");
  }
};

const topics = Object.keys(TOPICS) as Topic[];
console.log("Temas / Topics:");
topics.forEach((key, i) => console.log(`  ${i + 1}. ${TOPICS[key].es} / ${TOPICS[key].en}`));
let topic: Topic | undefined;
while (!topic) topic = topics[Number(await ask("Número del tema / Topic number", "4")) - 1];

const today = new Date().toISOString().slice(0, 10);
const date = await ask("Fecha / Date (YYYY-MM-DD)", today);
const icon = await ask("Ícono / Icon (https://lucide.dev/icons)", TOPICS[topic].icon);
const es = { title: await required("Título en español"), summary: await required("Resumen en español (una o dos frases)"), body: PLACEHOLDER };
const en = { title: await required("Title in English"), summary: await required("Summary in English (one or two sentences)"), body: PLACEHOLDER };
rl.close();

const post = draftPost({ topic, date, icon, es, en });
const root = join(import.meta.dirname, "..", "src", "content", "news");
const paths = { es: join(root, "es", `${post.file}.md`), en: join(root, "en", `${post.file}.md`) };
if (existsSync(paths.es) || existsSync(paths.en)) {
  console.error(`Ya existe una novedad llamada ${post.file}.md / A post with that name already exists.`);
  process.exit(1);
}
writeFileSync(paths.es, post.es);
writeFileSync(paths.en, post.en);
console.log(`\nListo / Done:\n  ${paths.es}\n  ${paths.en}\n`);
console.log("Reemplace el texto de ejemplo en los dos archivos y corra `npm run check:content`.");
console.log("Replace the placeholder in both files and run `npm run check:content`.");
