// Talks and workshops. Add one here when it is scheduled; past ones drop off the page on their own.
// While the list is empty the page offers to notify visitors of the next one.
import type { Lang } from "../shared/i18n";

export type Talk = {
  /** Start, in ISO format with the time zone, e.g. "2027-01-14T19:00:00-03:00". */
  start: string;
  minutes: number;
  /** "online", or the venue's name and town. */
  where: Record<Lang, string>;
  title: Record<Lang, string>;
  text: Record<Lang, string>;
  /** Sign-up link (a form, Meetup, Luma...). Empty: people sign up through the page's form. */
  signup?: string;
};

export const talks: Talk[] = [];

export const upcoming = (now = new Date()) =>
  talks.filter((talk) => new Date(talk.start).getTime() > now.getTime()).sort((a, b) => a.start.localeCompare(b.start));
