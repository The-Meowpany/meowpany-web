// Share images (Open Graph), one per page. Each is a 1200x630 card drawn from an HTML template
// (src/pages/og-card/[id].astro, only built in development) and saved as public/og/<id>.jpg by
// scripts/og-images.mjs. A page whose image is missing falls back to /og.jpg.
import { type Lang, languages } from "./i18n";
import { industries } from "./industries";
import { posts } from "./news";
import { seo } from "./seo";

export type Card = { id: string; lang: Lang; title: string; text: string; label: string; accent?: string };

// The home card doubles as the site-wide fallback (public/og.jpg): it carries the offer, not a page title.
const offer = {
  es: { title: "Le hacemos su sistema.", accent: "Si no le gusta, no nos paga.", text: "Webs, tiendas y software a medida. Lo ve funcionando en 72 horas, sin costo, y recién ahí decide." },
  en: { title: "We build your system.", accent: "Don't like it? Don't pay.", text: "Custom websites, stores and software. See it working within 72 hours, free, and only then decide." },
};

export function cards(): Card[] {
  const list: Card[] = [];
  for (const lang of languages) {
    const label = lang === "es" ? "Novedades" : "News";
    for (const [key, byLang] of Object.entries(seo)) {
      if (!byLang) continue;
      if (key === "home") list.push({ id: `${lang}-home`, lang, ...offer[lang], label: "" });
      else list.push({ id: `${lang}-${key}`, lang, title: byLang[lang].title, text: byLang[lang].description, label: "" });
    }
    for (const post of posts(lang)) list.push({ id: `${lang}-news-${post.slug}`, lang, title: post.title, text: post.summary, label: `${label} · ${post.tag}` });
    for (const item of industries) list.push({ id: `${lang}-industry-${item.slug[lang]}`, lang, title: item[lang].title, text: item[lang].description, label: item[lang].name });
  }
  return list;
}
