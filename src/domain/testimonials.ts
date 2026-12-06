// Opinions clients leave on their private page once their project is delivered. The site publishes
// only the ones they allowed to publish, and only with words to read: a rating on its own says little.

export type Testimonial = { name: string; rating: number; text: string; at: number };

const MAX_TEXT = 600;
const MIN_TEXT = 12;

/** The sheet escapes text that could read as a formula; the page shows it as it was written. */
const clean = (value: string, max: number) => value.replace(/^'/, "").replace(/\s+/g, " ").trim().slice(0, max);

/** "Ana Pérez" signs as "Ana P.", so the section doesn't publish a full name for a short quote. */
export function shortName(value: string): string {
  const words = value.trim().split(/\s+/).filter(Boolean);
  const surname = words[1];
  return words.length && surname && surname.length > 2 ? `${words[0]} ${surname[0].toUpperCase()}.` : words[0] ?? "";
}

/** What the script answered, as the page shows it: authorised opinions with a text, best first. */
export function published(reply: unknown, limit = 3): Testimonial[] {
  const items = (reply as { testimonials?: unknown } | null)?.testimonials;
  if (!Array.isArray(items)) return [];
  const seen = new Set<string>();
  return items
    .map((item) => {
      const row = (item ?? {}) as Record<string, unknown>;
      return {
        name: shortName(String(row.name ?? "")),
        rating: Math.round(Number(row.rating) || 0),
        text: clean(String(row.text ?? ""), MAX_TEXT),
        at: Number(row.at) || 0,
      };
    })
    .filter((item) => item.name && item.text.length >= MIN_TEXT && item.rating >= 4 && item.rating <= 5)
    .filter((item) => !seen.has(item.text) && Boolean(seen.add(item.text)))
    .sort((a, b) => b.rating - a.rating || b.at - a.at)
    .slice(0, limit);
}

export async function readTestimonials(url: string, get: typeof fetch = (...args) => fetch(...args), limit = 3): Promise<Testimonial[]> {
  if (!url) return [];
  try {
    const response = await get(`${url}?action=testimonials`, { signal: AbortSignal.timeout(8_000) });
    return response.ok ? published(await response.json(), limit) : [];
  } catch {
    // No opinions is a valid page: the section simply isn't shown.
    return [];
  }
}

// Home and the pricing page ask for the same list while the site is built.
const cache = new Map<string, Promise<Testimonial[]>>();

export function testimonials(url: string, limit = 3): Promise<Testimonial[]> {
  const key = `${limit}:${url}`;
  if (!cache.has(key)) cache.set(key, readTestimonials(url, undefined, limit));
  return cache.get(key)!;
}
