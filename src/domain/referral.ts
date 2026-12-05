// Client referrals: every client gets a personal link (?ref=CODE). The code is derived from their
// email, so the same person always gets the same link and nobody needs a database to look it up.
// A visitor who arrives through a link keeps the code on their device, and any request they send
// afterwards carries it (src/services/leads.ts), so the team knows who recommended them.

/** A short, stable code for an email address: FNV-1a, in base 36. */
export function codeFor(email: string): string {
  let hash = 0x811c9dc5;
  for (const char of email.trim().toLowerCase()) {
    hash ^= char.codePointAt(0)!;
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(36).toUpperCase().padStart(7, "0");
}

/** The referral code in a query string, if it looks like one of ours. */
export function refFrom(search: string): string | undefined {
  const code = new URLSearchParams(search).get("ref")?.trim().toUpperCase();
  return code && /^[0-9A-Z]{4,12}$/.test(code) ? code : undefined;
}

export const referralLink = (origin: string, code: string) => {
  const url = new URL(origin);
  url.searchParams.set("ref", code);
  return url.toString();
};
