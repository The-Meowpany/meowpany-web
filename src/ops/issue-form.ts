// Reads the issue GitHub creates from the "New post" form (.github/ISSUE_TEMPLATE/new-post.yml) and turns
// it into a post. GitHub writes each field as "### <label>" followed by the answer, and "_No response_"
// for an optional field left empty.
import { TOPICS, type PostInput, type Topic } from "./post.ts";

// Labels of the form, in the order they appear. Changing a label in the form means changing it here.
export const FIELDS = {
  topic: "Tema / Topic",
  date: "Fecha / Date",
  icon: "Ícono / Icon",
  esTitle: "Título (español)",
  esSummary: "Resumen (español)",
  esBody: "Texto (español)",
  enTitle: "Title (English)",
  enSummary: "Summary (English)",
  enBody: "Text (English)",
} as const;

export function parseIssueForm(body: string): Record<string, string> {
  const answers: Record<string, string> = {};
  const parts = body.replace(/\r\n/g, "\n").split(/^### /m).slice(1);
  for (const part of parts) {
    const newline = part.indexOf("\n");
    const label = (newline === -1 ? part : part.slice(0, newline)).trim();
    const value = newline === -1 ? "" : part.slice(newline + 1).trim();
    answers[label] = value === "_No response_" ? "" : value;
  }
  return answers;
}

/** The post the issue describes, or the list of what's missing. `today` is used when no date was given. */
export function postFromIssue(body: string, today: string): { post: PostInput } | { missing: string[] } {
  const a = parseIssueForm(body);
  const get = (key: keyof typeof FIELDS) => a[FIELDS[key]] ?? "";
  // The dropdown answer looks like "guide — Guía / Guide": the key comes first.
  const topic = get("topic").split(/\s/)[0] as Topic;
  const required: (keyof typeof FIELDS)[] = ["esTitle", "esSummary", "esBody", "enTitle", "enSummary", "enBody"];
  const missing = required.filter((key) => !get(key)).map((key) => FIELDS[key]);
  if (!(topic in TOPICS)) missing.unshift(FIELDS.topic);
  if (missing.length) return { missing };
  const date = /^\d{4}-\d{2}-\d{2}$/.test(get("date")) ? get("date") : today;
  return {
    post: {
      topic,
      date,
      icon: get("icon") || undefined,
      es: { title: get("esTitle"), summary: get("esSummary"), body: get("esBody") },
      en: { title: get("enTitle"), summary: get("enSummary"), body: get("enBody") },
    },
  };
}
