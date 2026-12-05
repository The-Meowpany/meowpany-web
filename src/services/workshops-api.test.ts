import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { ApiError, WorkshopApi } from "./workshops-api.ts";

const realFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = realFetch; });

test("a dropped connection is tried again, a refusal is not", async () => {
  let calls = 0;
  globalThis.fetch = async () => { if (++calls < 3) throw new TypeError("network"); return Response.json({ ok: 1 }); };
  assert.deepEqual(await new WorkshopApi("", { tries: 3, pause: 0 }).get("/x"), { ok: 1 });
  calls = 0;
  globalThis.fetch = async () => { calls++; return Response.json({ error: "full" }, { status: 409 }); };
  await assert.rejects(new WorkshopApi("", { tries: 3, pause: 0 }).get("/x"), (error: ApiError) => error.code === "full");
  assert.equal(calls, 1);
  globalThis.fetch = async () => { throw new TypeError("network"); };
  await assert.rejects(new WorkshopApi("", { tries: 2, pause: 0 }).get("/x"), (error: ApiError) => error.code === "offline");
});

test("a post sends its body as json", async () => {
  let seen: RequestInit | undefined;
  globalThis.fetch = async (_url, init) => { seen = init; return Response.json({ ok: 1 }); };
  await new WorkshopApi("https://api.test").post("/registrations", { name: "Ana" });
  assert.equal(seen?.method, "POST");
  assert.deepEqual(seen?.body, JSON.stringify({ name: "Ana" }));
});
