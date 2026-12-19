// Team tooling for news posts, so a post can be written and checked without help: the GitHub form, the
// `npm run new:post` script and the content check in CI all use these rules. Nothing here ships with the
// site. A post is two Markdown files with the same file name, src/content/news/es/<name>.md and
// src/content/news/en/<name>.md; the English file name is the English address, and the Spanish file
// carries its own address in `slug`.

export type Lang = "es" | "en";
export type Topic = "launch" | "method" | "company" | "guide" | "opinion";

/** The label shown on each topic, and the icon used when the author doesn't pick one. */
export const TOPICS: Record<Topic, { es: string; en: string; icon: string }> = {
  launch: { es: "Lanzamiento", en: "Launch", icon: "rocket" },
  method: { es: "Método", en: "Method", icon: "ruler" },
  company: { es: "Novedades", en: "News", icon: "megaphone" },
  guide: { es: "Guía", en: "Guide", icon: "book-open" },
  opinion: { es: "Opinión", en: "Opinion", icon: "message-circle" },
};

/** Text `npm run new:post` leaves in place of the body; the check refuses to publish it. */
export const PLACEHOLDER = "ESCRIBA AQUÍ EL TEXTO / WRITE THE TEXT HERE";

// Search engines cut titles and descriptions past these lengths (see src/shared/seo.ts).
export const LIMITS = { title: 60, description: 160 };

export type Draft = {
  title: string;
  summary: string;
  body: string;
  /** Address of the post; made from the title when missing. */
  slug?: string;
  seoTitle?: string;
  seoDescription?: string;
};

export type PostInput = { topic: Topic; date: string; icon?: string; es: Draft; en: Draft };

/** "¿Cuánto cuesta una tienda?" → "cuanto-cuesta-una-tienda". */
export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
}

const quote = (text: string) => JSON.stringify(text.trim());

/** The two files of a post: their shared file name and their contents. */
export function draftPost(input: PostInput): { file: string; es: string; en: string } {
  const icon = input.icon?.trim() || TOPICS[input.topic].icon;
  const esSlug = input.es.slug?.trim() || slugify(input.es.title);
  const file = input.en.slug?.trim() || slugify(input.en.title);
  const render = (lang: Lang, draft: Draft, slug?: string) => {
    const lines = ["---"];
    if (draft.seoTitle?.trim()) lines.push(`seoTitle: ${quote(draft.seoTitle)}`);
    if (draft.seoDescription?.trim()) lines.push(`seoDescription: ${quote(draft.seoDescription)}`);
    if (slug) lines.push(`slug: ${quote(slug)}`);
    lines.push(
      `title: ${quote(draft.title)}`,
      `date: ${input.date}`,
      `summary: ${quote(draft.summary)}`,
      `topic: "${input.topic}"`,
      `icon: "${icon}"`,
      `tag: "${TOPICS[input.topic][lang]}"`,
      "---",
      "",
      draft.body.trim().replace(/\r\n/g, "\n"),
      "",
    );
    return lines.join("\n");
  };
  return { file, es: render("es", input.es, esSlug), en: render("en", input.en) };
}

export type Frontmatter = Record<string, string>;

/** Reads the simple `key: value` frontmatter the posts use. Returns null when there is none. */
export function parseFrontmatter(text: string): { data: Frontmatter; body: string } | null {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text.replace(/^\uFEFF/, ""));
  if (!match) return null;
  const data: Frontmatter = {};
  for (const line of match[1].split(/\r?\n/)) {
    const pair = /^([A-Za-z]+):\s*(.*)$/.exec(line);
    if (!pair) continue;
    let value = pair[2].trim();
    if (value.startsWith('"')) {
      try {
        value = JSON.parse(value);
      } catch {
        /* left as written; the check below reports it */
      }
    }
    data[pair[1]] = value;
  }
  return { data, body: match[2] };
}

export type Finding = { level: "error" | "warning"; file: string; message: string };

const REQUIRED = ["title", "date", "summary", "topic", "icon", "tag"];

/** Checks one post file. `icons` is the set of icon names that exist; skipped when not given. */
export function checkPost(file: string, text: string, lang: Lang, icons?: Set<string>): Finding[] {
  const found: Finding[] = [];
  const error = (message: string) => found.push({ level: "error", file, message });
  const warn = (message: string) => found.push({ level: "warning", file, message });
  const parsed = parseFrontmatter(text);
  if (!parsed) return [{ level: "error", file, message: "Missing the --- frontmatter block at the top" }];
  const { data, body } = parsed;
  for (const key of REQUIRED) if (!data[key]) error(`Missing "${key}"`);
  if (data.date && (!/^\d{4}-\d{2}-\d{2}$/.test(data.date) || Number.isNaN(Date.parse(data.date)))) error(`"date" must be YYYY-MM-DD, not "${data.date}"`);
  const topic = data.topic as Topic;
  if (data.topic && !(topic in TOPICS)) error(`"topic" must be one of ${Object.keys(TOPICS).join(", ")}`);
  else if (data.topic && data.tag && data.tag !== TOPICS[topic][lang]) warn(`"tag" is usually "${TOPICS[topic][lang]}" for topic "${topic}"`);
  if (icons && data.icon && !icons.has(data.icon)) error(`Icon "${data.icon}" doesn't exist (see https://lucide.dev/icons)`);
  if (data.slug !== undefined && data.slug !== slugify(data.slug)) error(`"slug" may only have lowercase letters, numbers and dashes`);
  if (lang === "en" && data.slug) warn(`English posts take their address from the file name; "slug" is ignored there`);
  const title = data.seoTitle || data.title || "";
  if (title.length > LIMITS.title) warn(`Title is ${title.length} characters; search engines cut it after ${LIMITS.title}. Add a shorter "seoTitle"`);
  const description = data.seoDescription || data.summary || "";
  if (description.length > LIMITS.description) warn(`Summary is ${description.length} characters; search engines cut it after ${LIMITS.description}. Add a shorter "seoDescription"`);
  if (!body.trim()) error("The post has no text");
  if (body.includes(PLACEHOLDER)) error("The post still has the placeholder text instead of the article");
  if (/^#\s/m.test(body)) error("Use ## for headings: the page already shows the title as the main heading");
  for (const [, href] of body.matchAll(/\]\(([^)\s]+)/g)) if (/^https?:\/\/(www\.)?meowpany\.us\.ci/i.test(href)) warn(`Link to our own site as a path, like /agendar/, not ${href}`);
  return found;
}

/** Every post needs both languages, under the same file name. */
export function checkPairs(es: string[], en: string[]): Finding[] {
  const found: Finding[] = [];
  for (const name of es) if (!en.includes(name)) found.push({ level: "error", file: `news/es/${name}`, message: `No English version: add news/en/${name}` });
  for (const name of en) if (!es.includes(name)) found.push({ level: "error", file: `news/en/${name}`, message: `No Spanish version: add news/es/${name}` });
  return found;
}

/** Spanish addresses must not repeat either. */
export function checkSlugs(entries: { file: string; slug: string }[]): Finding[] {
  const seen = new Map<string, string>();
  const found: Finding[] = [];
  for (const { file, slug } of entries) {
    const other = seen.get(slug);
    if (other) found.push({ level: "error", file, message: `Same address "${slug}" as ${other}` });
    else seen.set(slug, file);
  }
  return found;
}
