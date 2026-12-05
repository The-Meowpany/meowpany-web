// The list of share cards, for scripts/og-images.mjs. Development only, like the template.
import type { APIRoute } from "astro";
import { cards } from "../../content/share-cards";

export const GET: APIRoute = () => new Response(JSON.stringify(import.meta.env.PROD ? [] : cards().map((card) => card.id)), {
  headers: { "Content-Type": "application/json" },
});
