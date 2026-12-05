// Days without calls in Uruguay, for any year: the fixed holidays, the ones the law moves to a Monday,
// and the ones that hang from Easter (Carnival and Tourism Week). integrations/google/Code.js carries
// the same calculation, and a test keeps both equal.

const day = (year: number, month: number, date: number) => new Date(Date.UTC(year, month - 1, date));
const key = (date: Date) => date.toISOString().slice(0, 10);
const add = (date: Date, days: number) => new Date(date.getTime() + days * 86_400_000);

/** Easter Sunday (Gregorian calendar). */
export function easter(year: number): Date {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  return day(year, Math.floor((h + l - 7 * m + 114) / 31), ((h + l - 7 * m + 114) % 31) + 1);
}

/** On a Tuesday or Wednesday the holiday goes back to Monday; on a Thursday or Friday, to the next one. */
const toMonday = (date: Date) => add(date, ({ 2: -1, 3: -2, 4: 4, 5: 3 } as Record<number, number>)[date.getUTCDay()] ?? 0);

export function holidays(year: number): string[] {
  const sunday = easter(year);
  const fixed = [[1, 1], [1, 6], [5, 1], [6, 19], [7, 18], [8, 25], [11, 2], [12, 24], [12, 25], [12, 31]].map(([m, d]) => day(year, m, d));
  const moved = [[4, 19], [5, 18], [10, 12]].map(([m, d]) => toMonday(day(year, m, d)));
  const easterly = [-48, -47, -6, -5, -4, -3, -2].map((days) => add(sunday, days));
  return [...new Set([...fixed, ...moved, ...easterly].map(key))].sort();
}
