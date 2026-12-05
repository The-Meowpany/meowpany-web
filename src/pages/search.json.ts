// The site search index, built with the site: every page with search copy, every news post and
// every industry page, in both languages. The search box (Search.astro) loads it on first use.
import type { APIRoute } from "astro";
import { type Lang, languages, routes } from "../shared/i18n";
import { industries, industryPath } from "../content/industries";
import { withBase } from "../shared/url";
import { newsPath, posts } from "../content/news";
import { seo } from "../shared/seo";

type Entry = { lang: Lang; kind: "page" | "news" | "industry"; title: string; text: string; url: string };

export const GET: APIRoute = () => {
  const entries: Entry[] = [];
  for (const lang of languages) {
    for (const [key, byLang] of Object.entries(seo)) {
      const route = routes[key as keyof typeof routes][lang];
      if (!byLang || route.includes("#")) continue;
      entries.push({ lang, kind: "page", title: byLang[lang].title, text: byLang[lang].description, url: withBase(route) });
    }
    for (const post of posts(lang)) entries.push({ lang, kind: "news", title: post.title, text: post.summary, url: newsPath(lang, post.slug) });
    for (const item of industries) entries.push({ lang, kind: "industry", title: item[lang].title, text: item[lang].description, url: withBase(industryPath(lang, item.slug[lang])) });
  }
  return new Response(JSON.stringify(entries), { headers: { "Content-Type": "application/json; charset=utf-8" } });
};
