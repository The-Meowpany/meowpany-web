// Ranking for the site search: accent- and case-insensitive, every word must appear, and a match in
// the title weighs more than one in the description.

export type SearchEntry = { lang: string; kind: string; title: string; text: string; url: string };

export const normalize = (value: string) =>
  value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function search(entries: SearchEntry[], query: string, lang: string, limit = 8): SearchEntry[] {
  const words = normalize(query).split(/\s+/).filter((word) => word.length > 1);
  if (!words.length) return [];
  return entries
    .filter((entry) => entry.lang === lang)
    .map((entry) => {
      const title = normalize(entry.title);
      const text = normalize(entry.text);
      let score = 0;
      for (const word of words) {
        if (title.includes(word)) score += title.startsWith(word) ? 4 : 3;
        else if (text.includes(word)) score += 1;
        else return { entry, score: 0 };
      }
      return { entry, score };
    })
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((result) => result.entry);
}
