// The quick matcher on the home page: a visitor ticks what they need and sees the service that
// covers most of it. Lighter than the diagnosis (src/domain/diagnosis.ts), which it links to.
import { NEEDS, type Need } from "./diagnosis.ts";

export const GOALS = {
  found: { website: 3 },
  sell: { store: 3 },
  bookings: { custom: 2, website: 1 },
  operations: { custom: 3 },
  integrate: { custom: 3 },
  maintain: { support: 3 },
  team: { hours: 3 },
} as const satisfies Record<string, Partial<Record<Need, number>>>;

export type Goal = keyof typeof GOALS;

/** The best service for the ticked goals, or null when nothing is ticked. Ties go to the simpler one. */
export function match(goals: Goal[]): { need: Need; covered: Goal[] } | null {
  const valid = goals.filter((goal) => Object.hasOwn(GOALS, goal));
  if (!valid.length) return null;
  const score = (need: Need) => valid.reduce((sum, goal) => sum + ((GOALS[goal] as Partial<Record<Need, number>>)[need] ?? 0), 0);
  const need = [...NEEDS].sort((a, b) => score(b) - score(a) || NEEDS.indexOf(a) - NEEDS.indexOf(b))[0];
  return { need, covered: valid.filter((goal) => ((GOALS[goal] as Partial<Record<Need, number>>)[need] ?? 0) > 0) };
}
