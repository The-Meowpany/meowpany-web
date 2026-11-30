// Client of the Google Apps Script web app (integrations/google/Code.js) that receives the forms,
// books calls in the team's calendar and keeps the newsletter list.

export type Reply = { ok: boolean; error?: string };
export type Busy = [start: number, end: number][];

/** text/plain keeps it a simple request: Apps Script doesn't answer the preflight a JSON one needs. */
export async function callBackend(url: string, action: "lead" | "book" | "subscribe", data: object, post: typeof fetch = (...args) => fetch(...args)): Promise<Reply> {
  const response = await post(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ ...data, action }), signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return await response.json() as Reply;
}

/** Periods the team already has taken. An unreachable calendar hides nothing: the script checks again on booking. */
export async function busyTimes(url: string, get: typeof fetch = (...args) => fetch(...args)): Promise<Busy> {
  try {
    const reply = await (await get(`${url}?action=busy`, { signal: AbortSignal.timeout(12_000) })).json() as { busy?: unknown };
    return Array.isArray(reply.busy) ? reply.busy.filter((p): p is [number, number] => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1])) : [];
  } catch {
    return [];
  }
}

export const isFree = (start: Date, minutes: number, busy: Busy) =>
  !busy.some(([from, to]) => from < start.getTime() + minutes * 60_000 && to > start.getTime());
