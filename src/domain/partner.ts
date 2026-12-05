// What the partner page works out: commissions, the partner's links and the messages to open with.
import { codeFor, referralLink } from "./referral.ts";

export type Earnings = { each: number; month: number; year: number; onApproval: number; onDelivery: number };

/** Commission is a share of what is collected: half of a project is paid on approval and half on delivery. */
export function earnings(amount: number, projectsPerYear: number, rate: number): Earnings {
  const clean = (n: number, max: number) => (Number.isFinite(n) ? Math.min(Math.max(n, 0), max) : 0);
  const cents = Math.round((Math.round(clean(amount, 1_000_000) * 100) * rate) / 100);
  const onApproval = Math.round(cents / 2);
  const year = cents * Math.floor(clean(projectsPerYear, 500));
  return { each: cents / 100, onApproval: onApproval / 100, onDelivery: (cents - onApproval) / 100, year: year / 100, month: Math.round(year / 12) / 100 };
}

/** The same personal code on any page of the site, so a partner can send the one that fits. */
export const partnerLink = (page: string, email: string) => referralLink(page, codeFor(email));

/** Fills {business} and {link}. A message without a link yet keeps only its words. */
export const message = (template: string, business: string, link: string) =>
  template.replaceAll("{business}", () => business).replaceAll("{link}", () => link).trim();

export type Fit = "great" | "maybe" | "later";
/** Answers to the five questions about a contact, in order: the first two weigh double. */
export function fit(answers: boolean[]): Fit {
  const score = answers.reduce((sum, yes, i) => sum + (yes ? (i < 2 ? 2 : 1) : 0), 0);
  return score >= 5 ? "great" : score >= 3 ? "maybe" : "later";
}
