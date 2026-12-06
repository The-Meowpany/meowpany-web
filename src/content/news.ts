// The news section: Markdown posts in src/content/news/<lang>/, newest first. Links inside posts are written
// root-relative (/agendar/) and get the site's base path in `html()`.
import type { Lang } from "../shared/i18n";
import { withBase } from "../shared/url";

type Module = { frontmatter: { title: string; date: string | Date; summary: string; tag: string; topic?: Topic; icon?: string; pinned?: boolean; /** Public slug, when the file is named differently. */ slug?: string; /** Shorter title for search results. */ seoTitle?: string; /** Shorter description for search results. */ seoDescription?: string }; compiledContent?: () => string | Promise<string> };

const sources: Record<Lang, Record<string, Module>> = {
  es: import.meta.glob<Module>("./news/es/*.md", { eager: true }),
  en: import.meta.glob<Module>("./news/en/*.md", { eager: true }),
};

/** What a post is about; it picks the cover art (NewsCover.astro). */
export type Topic = "launch" | "method" | "company" | "guide" | "opinion";

export type Post = { slug: string; title: string; date: Date; summary: string; /** Shorter versions for search results, when the originals would be cut off. */ seoTitle?: string; seoDescription?: string; tag: string; topic: Topic; icon?: string; pinned: boolean; html: () => Promise<string> };

export function posts(lang: Lang): Post[] {
  return Object.entries(sources[lang])
    .map(([file, module]) => ({
      slug: module.frontmatter.slug ?? file.split("/").pop()!.replace(/\.md$/, ""),
      title: module.frontmatter.title,
      date: new Date(module.frontmatter.date),
      summary: module.frontmatter.summary,
      seoTitle: module.frontmatter.seoTitle,
      seoDescription: module.frontmatter.seoDescription,
      tag: module.frontmatter.tag,
      topic: module.frontmatter.topic ?? "company",
      icon: module.frontmatter.icon,
      pinned: module.frontmatter.pinned === true,
      html: async () => String((await module.compiledContent?.()) ?? "").replace(/href="\/(?!\/)/g, `href="${withBase("/")}`),
    }))
    .sort((a, b) => b.date.getTime() - a.date.getTime() || a.title.localeCompare(b.title));
}

export const newsPath = (lang: Lang, slug?: string) =>
  withBase(`${lang === "es" ? "/novedades/" : "/en/news/"}${slug ? `${slug}/` : ""}`);

export const formatDate = (date: Date, lang: Lang, month: "long" | "short" = "long") =>
  date.toLocaleDateString(lang === "es" ? "es-UY" : "en-US", { day: "numeric", month, year: "numeric", timeZone: "UTC" });

/** Minutes to read a post at 200 words a minute, never less than one. */
export const readingMinutes = (html: string) =>
  Math.max(1, Math.round(html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length / 200));
