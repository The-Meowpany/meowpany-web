// The workshop manager: a page that only this computer can open, at http://localhost:8790. It works on the
// published data with the Cloudflare session of whoever runs it (`wrangler login`); --local uses the local data.
import { execFile, spawn } from "node:child_process";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import { existsSync, readFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { build } from "esbuild";
import { checkFile } from "../scripts/files.mjs";
import * as data from "./data.mjs";

const PORT = 8790;
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const site = join(root, "..");
const where = process.argv.includes("--local") ? "--local" : "--remote";
const token = randomBytes(24).toString("hex");
const run = promisify(execFile);

const wrangler = async (...args) => (await run(process.execPath, [join(root, "node_modules", "wrangler", "bin", "wrangler.js"), ...args],
  { cwd: root, maxBuffer: 64e6, env: { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" }, windowsHide: true })).stdout;
const d1 = (...args) => wrangler("d1", "execute", "workshops", where, ...args);
const db = {
  async all(list) {
    const output = await d1("--json", "--command", list.join("; "));
    return JSON.parse(output.slice(output.indexOf("["))).map((answer) => answer.results);
  },
  query: async (sql) => (await db.all([sql]))[0],
  async run(sql) {
    // Logos make long statements, which do not fit in a Windows command line.
    if (sql.length < 8000) { await d1("--json", "--command", sql); return; }
    const script = join(root, ".load.sql");
    try {
      writeFileSync(script, sql);
      await d1("--file", script, "--yes");
    } finally {
      rmSync(script, { force: true });
    }
  },
};

async function putFile({ name, content }) {
  const bytes = Buffer.from(content, "base64");
  checkFile(name, bytes);
  const stored = `${createHash("sha256").update(bytes).digest("hex").slice(0, 32)}${extname(name).toLowerCase()}`;
  mkdirSync(join(root, "gifts"), { recursive: true });
  writeFileSync(join(root, "gifts", stored), bytes);
  return stored;
}
/** Files travel with the server. Publishing replaces them all, so it stops if any is not on this computer. */
async function publishFiles() {
  if (where === "--local") return;
  const missing = (await db.query("SELECT file FROM gifts WHERE file IS NOT NULL")).filter(({ file }) => !existsSync(join(root, "gifts", basename(file))));
  if (missing.length) throw new Error("missing_files");
  await wrangler("deploy");
}

const actions = {
  state: () => data.state(db),
  login: () => new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [join(root, "node_modules", "wrangler", "bin", "wrangler.js"), "login"], { cwd: root, stdio: "ignore", windowsHide: true });
    child.on("exit", (code) => (code === 0 ? resolve({}) : reject(new Error("login"))));
  }),
  saveOrganizer: (body) => data.saveOrganizer(db, body),
  saveEvent: (body) => data.saveEvent(db, body),
  setWindow: (body) => data.setWindow(db, body),
  deleteEvent: (body) => data.deleteEvent(db, body),
  people: (body) => data.people(db, body),
  check: (body) => data.check(db, body),
  act: (body) => data.act(db, body),
  async saveGift(body) {
    const file = body.file ? await putFile(body.file) : undefined;
    await data.saveGift(db, body, file);
    if (file) await publishFiles();
  },
  deleteGift: (body) => data.deleteGift(db, body),
};

const bundle = (await build({ entryPoints: [join(here, "app.ts")], bundle: true, write: false, format: "iife", target: "es2022", minify: true, nodePaths: [join(site, "node_modules")] })).outputFiles[0].text;
const files = {
  "/app.js": ["text/javascript", () => bundle],
  "/style.css": ["text/css", () => readFileSync(join(here, "style.css"))],
  "/brand/mark.svg": ["image/svg+xml", () => readFileSync(join(site, "public/brand/mark.svg"))],
  "/brand/wordmark-light.png": ["image/png", () => readFileSync(join(site, "public/brand/wordmark-light.png"))],
  ...Object.fromEntries([600, 700, 800].map((w) => [`/fonts/fira-${w}.woff2`, ["font/woff2", () => readFileSync(join(site, `src/styles/fonts/fira-sans-latin-${w}-normal.woff2`))]])),
  ...Object.fromEntries(["normal", "italic"].map((s) => [`/fonts/serif-${s}.woff2`, ["font/woff2", () => readFileSync(join(site, `node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-${s}.woff2`))]])),
  "/fonts/inter.woff2": ["font/woff2", () => readFileSync(join(site, "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2"))],
};
const page = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>The Meowpany</title><link rel="icon" href="/brand/mark.svg"><link rel="stylesheet" href="/style.css"></head><body><div id="app" data-token="${token}" data-local="${where === "--local"}"></div><script src="/app.js"></script></body></html>`;

const same = (given) => typeof given === "string" && given.length === token.length && timingSafeEqual(Buffer.from(given), Buffer.from(token));
function read(request) {
  return new Promise((resolve, reject) => {
    const parts = [];
    let size = 0;
    request.on("data", (part) => { size += part.length; if (size > 15e6) { reject(new Error("too_large")); request.destroy(); } else parts.push(part); });
    request.on("end", () => { try { resolve(JSON.parse(Buffer.concat(parts).toString("utf8"))); } catch (error) { reject(error); } });
    request.on("error", reject);
  });
}
/** A code the page can explain; anything unexpected keeps its own words. */
function reason(error) {
  const text = `${error.stderr ?? ""}${error.stdout ?? ""}${error.message}`;
  if (/not authenticated|wrangler login|Authentication error|10000|CLOUDFLARE_API_TOKEN/i.test(text)) return "session";
  if (/fetch failed|ENOTFOUND|ETIMEDOUT|ECONNRESET/i.test(text)) return "offline";
  if (/UNIQUE constraint/i.test(text)) return "repeated";
  return String(error.stderr ? text.match(/"text":\s*"([^"]+)"/)?.[1] ?? "server" : error.message).slice(0, 300);
}

let queue = Promise.resolve();
createServer(async (request, response) => {
  const send = (status, type, body) => {
    response.writeHead(status, {
      "Content-Type": `${type}; charset=utf-8`, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer",
      "Content-Security-Policy": "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    });
    response.end(body);
  };
  // Other sites open in this browser cannot reach it: the address must be this one and calls carry the page's key.
  if (![`localhost:${PORT}`, `127.0.0.1:${PORT}`].includes(request.headers.host)) return send(403, "text/plain", "");
  const path = request.url.split("?")[0];
  if (request.method === "GET" && path === "/") return send(200, "text/html", page);
  if (request.method === "GET" && files[path]) return send(200, files[path][0], files[path][1]());
  const name = path.match(/^\/api\/(\w+)$/)?.[1];
  if (request.method !== "POST" || !name || !Object.hasOwn(actions, name)) return send(404, "text/plain", "");
  if (!same(request.headers["x-key"])) return send(403, "application/json", '{"error":"reload"}');
  try {
    const body = await read(request);
    // One at a time, so two clicks never interleave their changes.
    const job = queue.then(() => actions[name](body));
    queue = job.catch(() => {});
    send(200, "application/json", JSON.stringify((await job) ?? {}));
  } catch (error) {
    send(400, "application/json", JSON.stringify({ error: reason(error) }));
  }
}).on("error", (error) => {
  // Already running: the browser goes to the one that is open.
  if (error.code === "EADDRINUSE") open();
  else throw error;
  process.exit(0);
}).listen(PORT, "127.0.0.1", () => {
  console.log(`http://localhost:${PORT}`);
  open();
});

function open() {
  if (process.argv.includes("--no-open") || process.platform !== "win32") return;
  spawn("explorer.exe", [`http://localhost:${PORT}`], { detached: true, stdio: "ignore" }).unref();
}
