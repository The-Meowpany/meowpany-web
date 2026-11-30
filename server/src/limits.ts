import { hmac } from "./crypto.ts";
import type { Env } from "./index.ts";

// A whole room shares one address on the venue's Wi-Fi, so these allow 40 people and their retries.
export const LIMITS = {
  badCode: { max: 120, minutes: 10 },
  lookup: { max: 600, minutes: 10 },
  register: { max: 300, minutes: 10 },
  gifts: { max: 2000, minutes: 10 },
  verify: { max: 300, minutes: 10 },
} as const;

/**
 * Counts one attempt and answers whether it fits in the window's allowance. With a count of zero it
 * only asks whether there is any left. The visitor's address itself is never stored.
 */
export async function allow(env: Env, bucket: keyof typeof LIMITS, who: string, now: number, count = 1): Promise<boolean> {
  const { max, minutes } = LIMITS[bucket];
  const slot = Math.floor(now / (minutes * 60_000));
  const key = await hmac(env.RATE_LIMIT_KEY, `${bucket}:${slot}:${who}`);
  if (count === 0) {
    const row = await env.DB.prepare("SELECT hits FROM rate_limits WHERE key = ?").bind(key).first<{ hits: number }>();
    return (row?.hits ?? 0) < max;
  }
  const row = await env.DB.prepare(
    "INSERT INTO rate_limits (key, hits, expires_at) VALUES (?1, 1, ?2) ON CONFLICT (key) DO UPDATE SET hits = hits + 1 RETURNING hits",
  ).bind(key, (slot + 1) * minutes * 60_000).first<{ hits: number }>();
  return row!.hits <= max;
}
