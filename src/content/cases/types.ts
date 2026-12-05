import type { Lang, RouteKey } from "../../shared/i18n.ts";

/** The drawing behind the name (src/components/CaseArt.astro). */
export type Art = "waves" | "rings" | "bridge" | "fan" | "stack" | "commits" | "hive";
export type Screen = { file: string; label: string; alt: string };
export type Study = {
  kicker: string; badge: string; lead: string; whatsapp: string;
  figures: [value: string, text: string][];
  screensTitle?: string; screensNote?: string; screens?: Screen[];
  /** A contest or event the project took part in; image is public/cases/<file>.webp. */
  event?: { image: string; alt: string; title: string; text: string; facts?: [value: string, text: string][] };
  /** An idea told as a flow of steps, and what it changes for each side. */
  proposal?: { title: string; lead: string; steps: [icon: string, name: string, text: string][]; sides: [icon: string, name: string, text: string][] };
  problemTitle: string; problem: string[];
  /** Small facts next to the problem: who it is for, where, what we did. */
  facts: [term: string, detail: string][];
  modulesTitle: string; modulesLead: string; modules: [icon: string, title: string, text: string][];
  decisionsTitle: string; decisions: [icon: string, title: string, text: string][];
  stateTitle: string; stateLead: string; state: [kind: "done" | "now" | "next", title: string, text: string][]; limits: string;
  ctaTitle: string; ctaText: string;
};
export type Case = {
  key: RouteKey; name: string; art: Art;
  /** A client's own emblem and lettering, public/cases/<file>.svg. */
  mark?: string;
  inDevelopment?: true;
  /** Background of the hero and the card, and the colour of its lines. */
  colors: [from: string, to: string, line: string];
  card: Record<Lang, { badge: string; title: string; text: string; with?: string }>;
  logos?: string[];
  /** Background of the strip that shows them, for logos drawn in white. */
  logosOn?: "night";
  study?: Record<Lang, Study>;
};
