// What a client's private page shows. The steps mirror STEPS in integrations/google/Code.js.
export type Project = { name: string; step: number; note: string; preview: string; updated: number; reviewed: boolean };
export const DELIVERED = 6;

/** The key travels after the "#", so it never reaches a server's log. */
export const keyOf = (hash: string) => {
  const key = hash.replace(/^#/, "").toLowerCase();
  return /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(key) ? key : "";
};

export async function readProject(url: string, key: string, get: typeof fetch = (...args) => fetch(...args)): Promise<Project | null> {
  const reply = await (await get(`${url}?action=project&token=${key}`, { signal: AbortSignal.timeout(20_000), referrerPolicy: "no-referrer" })).json();
  return reply.ok ? reply as Project : null;
}

export async function sendReview(url: string, review: { token: string; rating: number; text: string; publish: boolean }, post: typeof fetch = (...args) => fetch(...args)): Promise<boolean> {
  const response = await post(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ ...review, action: "review" }), signal: AbortSignal.timeout(20_000) });
  return Boolean((await response.json()).ok);
}
