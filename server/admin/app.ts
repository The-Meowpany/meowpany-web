// The workshop manager's page.
import { badgeCanvas, loadIcon } from "../../src/lib/art/badge.ts";
import { drawCertificate } from "../../src/lib/art/certificate.ts";
import { icons } from "../../src/lib/art/icons.ts";
import { themes } from "../../src/lib/art/themes.ts";
import { qrMatrix, sheetOf } from "../../src/lib/certificate.ts";
import { fill } from "../../src/lib/workshops.ts";
import { workshopCopy } from "../../src/workshops.ts";
import { texts } from "./text.ts";

const SITE = "https://meowpany.us.ci/charlas/";
const ZONE = "America/Montevideo";
const OFFSET = "-03:00";
const app = document.getElementById("app")!;
let lang: "es" | "en" = localStorage.getItem("lang") === "en" ? "en" : "es";
let t = texts[lang];
let data: any = null;

type Child = Node | string | null | false | undefined;
function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, any> = {}, ...children: Child[]): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith("on")) element.addEventListener(key.slice(2), value);
    else if (key in element && key !== "list") (element as any)[key] = value;
    else if (value !== undefined) element.setAttribute(key, value);
  }
  element.append(...children.filter((child): child is Node | string => Boolean(child)));
  return element;
}
const locale = () => (lang === "es" ? "es-UY" : "en-US");
const moment = (at: number) => new Intl.DateTimeFormat(locale(), { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: ZONE }).format(at);
const dateOf = (at: number) => new Intl.DateTimeFormat("sv-SE", { timeZone: ZONE }).format(at);
const timeOf = (at: number) => new Intl.DateTimeFormat("sv-SE", { timeZone: ZONE, hour: "2-digit", minute: "2-digit" }).format(at);
const organizerOf = (event: any) => data.organizers.find((o: any) => o.id === event.organizer_id);
const linkOf = (event: any) => `${SITE}registro/#${event.code}`;

async function api(action: string, body: object = {}): Promise<any> {
  let response: Response;
  try {
    response = await fetch(`/api/${action}`, { method: "POST", headers: { "X-Key": app.dataset.token!, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  } catch {
    throw new Error("closed");
  }
  const answer = await response.json();
  if (!response.ok) throw new Error(answer.error);
  return answer;
}

const toast = h("div", { className: "toast", role: "status" });
toast.setAttribute("aria-live", "polite");
let hide: ReturnType<typeof setTimeout>;
function say(text: string, kind = "ok", stay = false) {
  clearTimeout(hide);
  toast.replaceChildren(text);
  toast.className = `toast show ${kind}`;
  if (!stay) hide = setTimeout(() => { toast.className = "toast"; }, 4500);
}
function problem(error: any) {
  const code = String(error?.message ?? "server");
  say(t.errors[code] ?? code, "bad", code === "session");
  if (code === "session") toast.append(" ", h("button", { className: "link", onclick: login }, t.login));
}
async function login() {
  say(t.loginWait, "ok", true);
  try { await api("login"); await reload(); toast.className = "toast"; } catch (error) { problem(error); }
}
/** Runs something from a button, which stays off meanwhile. */
async function busy(button: HTMLButtonElement | null, work: () => Promise<void>, text = t.saving) {
  const before = button?.textContent ?? "";
  if (button) { button.disabled = true; button.textContent = text; }
  try { await work(); } catch (error) { problem(error); } finally { if (button) { button.disabled = false; button.textContent = before; } }
}
const button = (text: string, work: () => Promise<void> | void, className = "ghost") => {
  const element = h("button", { className, type: "button" }, text);
  element.onclick = () => busy(element, async () => { await work(); }, t.saving);
  return element;
};

function shell(...content: Child[]) {
  const tab = (text: string, go: () => void) => h("button", { className: "tab", type: "button", onclick: go }, text);
  app.replaceChildren(
    h("header", {}, h("button", { className: "brand", type: "button", onclick: home }, h("img", { src: "/brand/mark.svg", alt: "" }), t.name),
      h("nav", {}, tab(t.organizers, organizers), tab(t.gifts, gifts), tab(t.language, () => { lang = lang === "es" ? "en" : "es"; localStorage.setItem("lang", lang); t = texts[lang]; document.documentElement.lang = lang; home(); }))),
    app.dataset.local === "true" ? h("p", { className: "local" }, t.localNote) : "",
    h("main", {}, ...content), toast);
  scrollTo(0, 0);
}
const heading = (title: string, ...extra: Child[]) => h("div", { className: "heading" }, h("h1", {}, title), h("div", { className: "row" }, ...extra));
const backTo = (go: () => void) => h("button", { className: "back", type: "button", onclick: go }, `← ${t.back}`);

async function reload(go: () => void = home) {
  data = await api("state");
  go();
}

function stateOf(event: any): [string, string] {
  const now = Date.now();
  if (now < event.opens_at) return ["early", fill(t.stateEarly, { when: moment(event.opens_at) })];
  if (now < event.closes_at) return ["open", fill(t.stateOpen, { when: moment(event.closes_at) })];
  return ["closed", t.stateClosed];
}

function home() {
  if (!data) return;
  const cards = data.events.map((event: any) => {
    const [state, text] = stateOf(event);
    const art = h("div", { className: "thumb" });
    badgeCanvas({ title: event.title_es, organizer: organizerOf(event).name, theme: event.theme, icon: event.icon }, 260).then((canvas) => art.append(canvas));
    return h("button", { className: "event", type: "button", onclick: () => detail(event.id) }, art,
      h("span", { className: "grow" }, h("span", { className: "title" }, lang === "en" ? event.title_en : event.title_es),
        h("span", { className: "sub" }, `${moment(event.starts_at)} · ${event.place} · ${organizerOf(event).name}`),
        h("span", { className: "chips" }, h("span", { className: `chip ${state}` }, text), h("span", { className: "chip" }, event.people === 1 ? t.claimedOne : fill(t.claimed, { n: event.people })),
          event.pending > 0 && h("span", { className: "chip warn" }, fill(t.pending, { n: event.pending })))));
  });
  const create = data.organizers.length ? () => eventForm() : () => organizerForm(null, () => eventForm());
  shell(heading(t.name, h("button", { className: "primary", type: "button", onclick: create }, t.newEvent)),
    cards.length ? h("div", { className: "list" }, ...cards) : h("p", { className: "empty" }, t.empty));
}

const field = (label: string, control: HTMLElement, wide = false) => h("label", { className: `field${wide ? " wide" : ""}` }, h("span", {}, label), control);
const choose = (options: [string, string][], value: string) => {
  const select = h("select", {}, ...options.map(([id, text]) => h("option", { value: id }, text)));
  select.value = value;
  return select;
};

function eventForm(event?: any) {
  const owner = event ? organizerOf(event) : data.organizers[data.organizers.length - 1];
  const title = h("input", { required: true, maxLength: 120, value: event?.title_es ?? "" });
  const titleEn = h("input", { maxLength: 120, value: event && event.title_en !== event.title_es ? event.title_en : "" });
  const kind = choose([["workshop", t.workshop], ["talk", t.talk]], event?.kind ?? "workshop");
  const organizer = choose(data.organizers.map((o: any) => [o.slug, o.name]), owner.slug);
  organizer.disabled = Boolean(event);
  const date = h("input", { type: "date", required: true, value: dateOf(event?.starts_at ?? Date.now()) });
  const time = h("input", { type: "time", required: true, value: timeOf(event?.starts_at ?? Date.now()) });
  const minutes = h("input", { type: "number", min: "5", max: "1440", required: true, value: String(event?.minutes ?? 90) });
  const place = h("input", { required: true, maxLength: 120, value: event?.place ?? "" });
  const capacity = h("input", { type: "number", min: "1", max: "5000", required: true, value: String(event?.capacity ?? 40) });
  const span = event ? (event.closes_at - event.opens_at) / 60_000 : 180;
  const window = choose([60, 120, 180, 360, 720, 1440, 2880].map((m) => [String(m), m === 60 ? t.hour : fill(t.hours, { n: m / 60 })]), String([60, 120, 180, 360, 720, 1440, 2880].includes(span) ? span : 180));
  const retention = choose([[90, 3], [180, 6], [365, 12]].map(([d, m]) => [String(d), m === 12 ? t.year : fill(t.months, { n: m })]), String(event?.retention_days ?? 365));
  let theme = event?.theme ?? "rose";
  let icon = event?.icon ?? "box";
  let windowChanged = false;
  window.onchange = () => { windowChanged = true; };

  const art = h("div", { className: "paper" });
  let drawing = 0;
  async function preview() {
    const turn = ++drawing;
    const org = data.organizers.find((o: any) => o.slug === organizer.value);
    const name = title.value || t.titleEs;
    const sheet = sheetOf({ name: t.sampleName, number: 1, status: "verified", publicCode: "MEOWPANYMEOWPANY", event: {
      code: "", kind: kind.value as "workshop", title: { es: name, en: titleEn.value || name }, place: place.value || t.place, startsAt: Date.parse(`${date.value}T${time.value || "00:00"}:00${OFFSET}`) || Date.now(),
      minutes: Number(minutes.value) || 60, timeZone: ZONE, opensAt: 0, closesAt: 0, deletedAt: 0, theme, icon,
      organizer: { name: org.name, logo: org.logo, contact: "", sponsor: org.sponsor, sponsorLogo: org.sponsor_logo },
    } }, workshopCopy[lang], lang, `${SITE}verificar/`);
    const canvas = await drawCertificate(sheet, 1754);
    if (turn === drawing) art.replaceChildren(canvas);
  }
  let wait: ReturnType<typeof setTimeout>;
  const later = () => { clearTimeout(wait); wait = setTimeout(preview, 250); };

  const swatches = h("div", { className: "swatches", role: "radiogroup" }, ...Object.entries(themes).map(([id, look]) => {
    const item = h("button", { type: "button", className: "swatch", title: id, onclick: () => { theme = id; mark(); later(); } });
    item.style.background = `linear-gradient(135deg, ${look.main}, ${look.deep})`;
    item.dataset.id = id;
    return item;
  }));
  const emblems = h("div", { className: "emblems" }, ...Object.keys(icons).filter((id) => id !== "crown").map((id) => {
    const item = h("button", { type: "button", className: "emblem", title: id, onclick: () => { icon = id; mark(); later(); } });
    item.dataset.id = id;
    loadIcon(id, "#2b282d").then((img) => img && item.append(img));
    return item;
  }));
  function mark() {
    for (const [box, value] of [[swatches, theme], [emblems, icon]] as const) for (const item of box.children) item.setAttribute("aria-pressed", String((item as HTMLElement).dataset.id === value));
  }
  mark();

  const save = h("button", { className: "primary", type: "submit" }, t.publish);
  const form = h("form", { className: "form", oninput: later, onsubmit: (e: Event) => {
    e.preventDefault();
    busy(save, async () => {
      const { slug } = await api("saveEvent", { organizer: organizer.value, event: {
        slug: event?.slug, kind: kind.value, title: { es: title.value.trim(), en: titleEn.value.trim() }, place: place.value.trim(), start: `${date.value}T${time.value}:00${OFFSET}`,
        minutes: Number(minutes.value), capacity: Number(capacity.value), windowMinutes: Number(window.value), retentionDays: Number(retention.value), theme, icon, resetWindow: windowChanged,
      } });
      await reload(() => detail(data.events.find((e: any) => e.slug === slug).id));
      say(t.published);
    });
  } },
    field(t.titleEs, title, true), field(t.titleEn, titleEn, true), field(t.kind, kind), field(t.organizer, organizer),
    field(t.date, date), field(t.time, time), field(t.minutes, minutes), field(t.capacity, capacity), field(t.place, place, true), field(t.window, window), field(t.retention, retention),
    h("div", { className: "wide" }, h("p", { className: "label" }, t.color), swatches), h("div", { className: "wide" }, h("p", { className: "label" }, t.emblem), emblems),
    h("div", { className: "wide row" }, save, !event && h("button", { className: "ghost", type: "button", onclick: () => organizerForm(null, () => eventForm()) }, t.addOrganizer)));
  shell(backTo(() => (event ? detail(event.id) : home())), heading(event ? t.edit : t.newEvent), h("div", { className: "split" }, form, h("aside", {}, h("p", { className: "label" }, t.preview), art)));
  preview();
  if (!event) title.focus();
}

function qrCanvas(text: string, pixels: number) {
  const matrix = qrMatrix(text);
  const unit = Math.floor(pixels / (matrix.length + 8));
  const size = unit * (matrix.length + 8);
  const canvas = h("canvas", { width: size, height: size });
  const g = canvas.getContext("2d")!;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, size, size);
  g.fillStyle = "#17131a";
  matrix.forEach((row, y) => row.forEach((on, x) => { if (on) g.fillRect((x + 4) * unit, (y + 4) * unit, unit, unit); }));
  return canvas;
}
function poster(event: any) {
  const close = () => { dialog.close(); if (document.fullscreenElement) document.exitFullscreen(); };
  const dialog = h("dialog", { className: "poster", onclose: () => dialog.remove() },
    h("div", {}, h("p", { className: "kicker" }, lang === "en" ? event.title_en : event.title_es), h("h2", {}, t.posterTitle), h("p", {}, t.posterText), h("p", { className: "big" }, "meowpany.us.ci/charlas"), h("p", {}, t.posterCode), h("p", { className: "code" }, `${event.code.slice(0, 4)}-${event.code.slice(4)}`)),
    qrCanvas(linkOf(event), 900), h("button", { className: "ghost corner", type: "button", onclick: close }, t.closeScreen));
  document.body.append(dialog);
  dialog.showModal();
  dialog.requestFullscreen?.().catch(() => {});
}
function save(canvas: HTMLCanvasElement, name: string) {
  canvas.toBlob((blob) => { if (blob) saveBlob(blob, name); }, "image/png");
}
function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  h("a", { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

function detail(id: number) {
  const event = data.events.find((e: any) => e.id === id);
  if (!event) return home();
  const [state, text] = stateOf(event);
  const again = () => reload(() => detail(id));
  const peopleBox = h("div", {}, h("p", { className: "muted" }, t.loading));
  shell(backTo(home), heading(lang === "en" ? event.title_en : event.title_es, h("button", { className: "ghost", type: "button", onclick: () => eventForm(event) }, t.edit)),
    h("p", { className: "muted" }, `${moment(event.starts_at)} · ${event.place} · ${organizerOf(event).name}`),
    h("section", { className: "panel share" }, qrCanvas(linkOf(event), 300), h("div", {},
      h("span", { className: `chip ${state}` }, text), h("p", { className: "code" }, `${event.code.slice(0, 4)}-${event.code.slice(4)}`),
      h("div", { className: "row" }, h("button", { className: "primary", type: "button", onclick: () => poster(event) }, t.showQr),
        h("button", { className: "ghost", type: "button", onclick: () => save(qrCanvas(linkOf(event), 1400), `${event.slug}.png`) }, t.saveQr),
        h("button", { className: "ghost", type: "button", onclick: () => navigator.clipboard.writeText(linkOf(event)).then(() => say(t.copied)) }, t.copyLink)),
      h("div", { className: "row" }, state === "open"
        ? button(t.closeNow, async () => { if (confirm(t.closeSure)) { await api("setWindow", { id, open: false }); await again(); } })
        : button(t.openNow, async () => { await api("setWindow", { id, open: true, minutes: Math.max(60, Math.round((event.closes_at - event.opens_at) / 60_000)) }); await again(); say(t.published); })))),
    h("section", { className: "panel" }, h("h2", {}, t.people), peopleBox),
    h("div", { className: "end" }, button(t.deleteEvent, async () => { if (confirm(fill(t.deleteSure, { title: event.title_es, n: event.people }))) { await api("deleteEvent", { id }); await reload(); } }, "danger")));
  people(event, peopleBox);
}

async function people(event: any, box: HTMLElement) {
  let rows: any[];
  try { rows = await api("people", { code: event.code }); } catch (error) { return problem(error); }
  const refresh = async () => { data = await api("state"); await people(event, box); };
  const act = async (action: string, numbers: string, text?: string) => { await api("act", { action, code: event.code, numbers, text }); await refresh(); say(t.saved); };
  const voidThem = async (numbers: string) => { const why = prompt(t.reasonAsk, t.reasonDefault); if (why?.trim()) await act("void", numbers, why); };
  if (!rows.length) { box.replaceChildren(h("p", { className: "muted" }, t.nobody), button(t.refresh, refresh)); return; }
  const list = h("div", { className: "people" });
  const search = h("input", { type: "search", placeholder: t.search, oninput: () => draw() });
  search.setAttribute("aria-label", t.search);
  const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const draw = () => list.replaceChildren(...rows.filter((row) => plain(row.name).includes(plain(search.value))).map((row) => h("div", { className: "person" },
    h("span", { className: "number" }, String(row.number)), h("span", { className: "grow" }, row.name, row.reason && h("small", {}, row.reason)), h("span", { className: `chip ${row.status}` }, (t as any)[row.status]),
    h("span", { className: "row" }, row.status !== "verified" && button(t.confirm, () => act("confirm", String(row.number))), row.status !== "void" && button(t.voidOne, () => voidThem(String(row.number))), more(row)))));
  const more = (row: any) => {
    const select = choose([["", "···"], ["rename", t.rename], ["export", t.exportOne], ["delete", t.deleteOne]], "");
    select.className = "more";
    select.setAttribute("aria-label", row.name);
    select.onchange = () => {
      const action = select.value;
      select.value = "";
      busy(null, async () => {
        const n = String(row.number);
        if (action === "rename") { const name = prompt(t.renameAsk, row.name); if (name && name !== row.name) await act("rename", n, name); }
        if (action === "export") saveBlob(new Blob([JSON.stringify(await api("act", { action: "export", code: event.code, numbers: n }), null, 2)], { type: "application/json" }), `${event.slug}-${n}.json`);
        if (action === "delete" && confirm(fill(t.deletePerson, { name: row.name }))) await act("delete", n);
      });
    };
    return select;
  };
  draw();
  const waiting = rows.filter((row) => row.status === "provisional").length;
  const area = h("textarea", { rows: 6, placeholder: "Ana Pérez\nJuan Sosa" });
  area.setAttribute("aria-label", t.checkTitle);
  const result = h("div", { className: "result" });
  box.replaceChildren(
    h("details", { className: "check", open: waiting > 0 }, h("summary", {}, t.checkTitle), h("p", { className: "muted" }, t.checkText), area,
      button(t.checkButton, async () => {
        const found = await api("check", { code: event.code, attendance: area.value });
        const group = (title: string, items: any[], marks: boolean, ...actions: [string, (numbers: string) => Promise<void>, string][]) => {
          const boxes: HTMLInputElement[] = [];
          const lines = items.map((item) => { const input = h("input", { type: "checkbox", value: String(item.number) }); boxes.push(input); return h("label", { className: "line" }, marks && input, h("span", {}, `${item.name}`, item.close && h("small", {}, fill(t.looksLike, { names: item.close.join(" / ") })))); });
          return h("div", { className: "group" }, h("h3", {}, `${title} (${items.length})`), ...(items.length ? lines : [h("p", { className: "muted" }, t.none)]),
            items.length > 0 && actions.length > 0 && h("div", { className: "row" }, ...actions.map(([label, work, style]) => button(label, async () => { const picked = marks ? boxes.filter((b) => b.checked).map((b) => b.value) : items.map((i) => i.number); if (picked.length) await work(picked.join(",")); }, style))));
        };
        const plainList = (title: string, names: string[]) => names.length > 0 && h("div", { className: "group" }, h("h3", {}, `${title} (${names.length})`), ...names.map((name) => h("p", {}, name)));
        result.replaceChildren(group(t.match, found.match, false, [t.confirmMatch, (n) => act("confirm", n), "primary"]),
          group(t.similar, found.check, true, [t.confirmMarked, (n) => act("confirm", n), "ghost"], [t.voidMarked, voidThem, "ghost"]),
          group(t.absent, found.absent, true, [t.voidMarked, voidThem, "danger"], [t.confirmMarked, (n) => act("confirm", n), "ghost"]),
          ...[plainList(t.duplicates, found.duplicates.map((pair: any[]) => pair.map((p) => `${p.number}. ${p.name}`).join("  ·  "))), plainList(t.unclaimed, found.unclaimed)].filter((x): x is HTMLDivElement => Boolean(x)));
      }, "primary"), result),
    h("div", { className: "row tools" }, search, waiting > 0 && button(t.confirmAll, async () => { if (confirm(fill(t.confirmAllSure, { n: waiting }))) await act("confirm", rows.filter((r) => r.status === "provisional").map((r) => r.number).join(",")); }), button(t.refresh, refresh)), list);
}

/** Shrinks a chosen logo until it fits in the database. */
async function logoOf(file: File): Promise<string> {
  const img = await createImageBitmap(file).catch(() => { throw new Error("logo"); });
  for (let max = 520; max > 60; max *= 0.8) {
    const k = Math.min(1, max / Math.max(img.width, img.height));
    const canvas = h("canvas", { width: Math.round(img.width * k), height: Math.round(img.height * k) });
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const url = canvas.toDataURL("image/png");
    if (url.length < 80_000) return url;
  }
  throw new Error("logo");
}
function logoField(label: string, start: string | null): [HTMLElement, () => string | null] {
  let value = start;
  const image = h("img", { alt: "" });
  const input = h("input", { type: "file", accept: "image/png,image/jpeg", onchange: () => busy(null, async () => { if (input.files?.[0]) { value = await logoOf(input.files[0]); show(); } }) });
  const remove = h("button", { className: "link", type: "button", onclick: () => { value = null; input.value = ""; show(); } }, t.removeLogo);
  const show = () => { image.hidden = remove.hidden = !value; if (value) image.src = value; };
  show();
  return [h("div", { className: "field logo wide" }, h("span", {}, label), image, h("div", { className: "row" }, input, remove)), () => value];
}

function organizers() {
  shell(backTo(home), heading(t.organizers, h("button", { className: "primary", type: "button", onclick: () => organizerForm(null, organizers) }, t.newOrganizer)),
    h("div", { className: "list" }, ...data.organizers.map((o: any) => h("button", { className: "event", type: "button", onclick: () => organizerForm(o, organizers) }, o.logo && h("img", { src: o.logo, alt: "", className: "orglogo" }), h("span", { className: "grow" }, h("span", { className: "title" }, o.name), h("span", { className: "sub" }, o.contact))))));
}
function organizerForm(row: any, done: () => void) {
  const name = h("input", { required: true, maxLength: 100, value: row?.name ?? "" });
  const contact = h("input", { required: true, type: "email", maxLength: 200, value: row?.contact ?? "" });
  const sponsor = h("input", { maxLength: 100, value: row?.sponsor ?? "" });
  const [logoBox, logo] = logoField(t.orgLogo, row?.logo ?? null);
  const [sponsorBox, sponsorLogo] = logoField(t.orgSponsorLogo, row?.sponsor_logo ?? null);
  const ok = h("button", { className: "primary", type: "submit" }, t.save);
  shell(backTo(row ? organizers : home), heading(row ? row.name : t.newOrganizer), !row && !data.organizers.length && h("p", { className: "muted" }, t.emptyOrganizer),
    h("form", { className: "form narrow", onsubmit: (e: Event) => { e.preventDefault(); busy(ok, async () => { await api("saveOrganizer", { slug: row?.slug, name: name.value.trim(), contact: contact.value.trim(), logo: logo(), sponsor: sponsor.value.trim(), sponsorLogo: sponsorLogo() }); await reload(done); say(t.saved); }); } },
      field(t.orgName, name, true), field(t.orgContact, contact, true), logoBox, field(t.orgSponsor, sponsor, true), sponsorBox, h("div", { className: "wide" }, ok)));
  name.focus();
}

function gifts() {
  const rows = data.gifts.map((gift: any) => h("div", { className: "person" }, h("span", { className: "grow" }, gift.title_es, h("small", {}, `${t.kinds[gift.kind as keyof typeof t.kinds]} · ${organizerOf(gift)?.name ?? ""} · ${{ claim: t.atClaim, verified: t.atVerified, events: t.atEvents }[gift.at as "claim"]}`)),
    button(t.remove, async () => { if (confirm(t.giftDelete)) { await api("deleteGift", { id: gift.id }); await reload(gifts); } })));
  shell(backTo(home), heading(t.gifts, data.organizers.length > 0 && h("button", { className: "primary", type: "button", onclick: giftForm }, t.newGift)), h("p", { className: "muted" }, t.giftIntro),
    rows.length ? h("section", { className: "panel" }, ...rows) : h("p", { className: "empty" }, t.noGifts));
}
function giftForm() {
  const title = h("input", { required: true, maxLength: 100 });
  const titleEn = h("input", { maxLength: 100 });
  const kind = choose(Object.entries(t.kinds), "sticker");
  const organizer = choose(data.organizers.map((o: any) => [o.slug, o.name]), data.organizers[0].slug);
  const event = h("select", {});
  const list = () => event.replaceChildren(h("option", { value: "" }, t.allEvents), ...data.events.filter((e: any) => organizerOf(e).slug === organizer.value).map((e: any) => h("option", { value: e.slug }, e.title_es)));
  organizer.onchange = list;
  list();
  const file = h("input", { type: "file", accept: ".png,.webp,.svg,.pdf,.stl" });
  const url = h("input", { type: "url", pattern: "https://.*", placeholder: "https://" });
  const author = h("input", { required: true, maxLength: 100, value: "The Meowpany" });
  const license = h("input", { required: true, maxLength: 60, value: "CC BY 4.0" });
  const at = choose([["claim", t.atClaim], ["verified", t.atVerified], ["events", t.atEvents]], "claim");
  const needed = h("input", { type: "number", min: "2", max: "50", value: "3" });
  const neededBox = field(t.giftNeeded, needed);
  const toggle = () => { neededBox.hidden = at.value !== "events"; };
  at.onchange = toggle;
  toggle();
  const ok = h("button", { className: "primary", type: "submit" }, t.publish);
  shell(backTo(gifts), heading(t.newGift), h("form", { className: "form narrow", onsubmit: (e: Event) => { e.preventDefault(); busy(ok, async () => {
    const chosen = file.files?.[0];
    const content = chosen && await new Promise<string>((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(String(r.result).split(",")[1]); r.onerror = reject; r.readAsDataURL(chosen); });
    await api("saveGift", { organizer: organizer.value, file: chosen && { name: chosen.name, content }, gift: { title: { es: title.value.trim(), en: titleEn.value.trim() }, kind: kind.value, event: event.value || undefined, url: url.value || undefined, author: author.value.trim(), license: license.value.trim(), at: at.value, needed: at.value === "events" ? Number(needed.value) : 0 } });
    await reload(gifts);
    say(t.published);
  }, file.files?.[0] ? t.publishing : t.saving); } },
    field(t.giftTitle, title, true), field(t.titleEn, titleEn, true), field(t.giftKind, kind), field(t.organizer, organizer), field(t.giftEvent, event, true), field(t.giftFile, file, true), field(t.giftUrl, url, true), field(t.giftAuthor, author), field(t.giftLicense, license), field(t.giftAt, at), neededBox, h("div", { className: "wide" }, ok)));
}

document.documentElement.lang = lang;
shell(h("p", { className: "empty" }, t.loading));
reload().catch(problem);
