// The gifts below a certificate. They load after it and never hold it back. A phone can remember its
// certificates, only if its owner asks, so that gifts for several events add up without accounts.
import type { WorkshopCopy } from "../content/workshop-copy.ts";
import { WorkshopApi } from "../services/workshops-api.ts";
import { errorText, fill, formatDate } from "./workshop-ui.ts";

type Gift = {
  id: number; kind: keyof WorkshopCopy["gifts"]["kind"]; title: { es: string; en: string }; author: string; license: string;
  at: "claim" | "verified" | "events"; needed: number; collectible: boolean; earned: boolean; url?: string | null; file?: string | null;
};
type Badge = { title: { es: string; en: string }; theme: string; icon: string; startsAt: number; timeZone: string; earned: boolean };
type Answer = { gifts: Gift[]; badges: Badge[]; organizer: string; special: { have: number; total: number } | null };
const KEY = "mp:certificates";
const MAX = 30;

export function remembered(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(saved) ? saved.filter((token) => /^[\w-]{43}$/.test(token)).slice(-MAX) : [];
  } catch {
    return [];
  }
}

export function rememberToken(token: string, keep: boolean) {
  const others = remembered().filter((other) => other !== token);
  const next = keep ? [...others, token].slice(-MAX) : others;
  try {
    if (next.length) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
  } catch { /* no storage: nothing is remembered */ }
}

/** This certificate first: the server adds up the others only if they are the same person's. */
export const tokensFor = (token: string) => [token, ...remembered().filter((other) => other !== token)].slice(0, MAX);

export async function showGifts(card: HTMLElement, token: string) {
  const root = card.querySelector<HTMLElement>("[data-gifts]")!;
  const { api = "", lang = "es" } = card.dataset;
  const language = lang === "en" ? "en" : "es";
  const text = JSON.parse(card.dataset.text!) as WorkshopCopy;
  const copy = text.gifts;
  const list = root.querySelector<HTMLElement>("[data-gift-list]")!;
  const badges = root.querySelector<HTMLElement>("[data-badges]")!;
  const status = root.querySelector<HTMLElement>("[data-gift-status]")!;
  const keep = root.querySelector<HTMLInputElement>("[data-remember]")!;
  const sent = () => JSON.stringify({ tokens: tokensFor(token) });
  const post = (): RequestInit => ({ method: "POST", headers: { "Content-Type": "application/json" }, body: sent() });

  async function download(gift: Gift, button: HTMLButtonElement) {
    button.disabled = true;
    status.textContent = copy.downloading;
    try {
      const response = await fetch(`${api}/gifts/${gift.id}`, { ...post(), credentials: "omit", referrerPolicy: "no-referrer" });
      if (!response.ok) throw new Error(String(response.status));
      const url = URL.createObjectURL(await response.blob());
      Object.assign(document.createElement("a"), { href: url, download: `${gift.title[language]}.${gift.file!.split(".").pop()}` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      status.textContent = "";
    } catch {
      status.textContent = copy.failed;
    } finally {
      button.disabled = false;
    }
  }

  const element = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, content: string) => Object.assign(document.createElement(tag), { className, textContent: content });
  function item(gift: Gift) {
    const row = element("li", `gift${gift.earned ? "" : " locked"}`, "");
    const body = element("div", "gift-body", "");
    body.append(element("p", "gift-kind", copy.kind[gift.kind]), element("p", "gift-title", gift.title[language]));
    const pending = gift.at === "events" ? fill(copy.needs, { n: gift.needed }) : gift.at === "verified" ? copy.onVerified : copy.onClaim;
    body.append(element("p", "gift-note", gift.earned ? fill(copy.credit, { author: gift.author, license: gift.license }) : pending));
    if (gift.kind === "github") body.append(element("p", "gift-note", copy.github));
    row.append(body);
    if (gift.earned && gift.file) {
      const button = element("button", "btn btn-ghost btn-sm", copy.download);
      button.type = "button";
      button.setAttribute("aria-label", `${copy.download}: ${gift.title[language]}`);
      button.onclick = () => download(gift, button);
      row.append(button);
    } else if (gift.earned && gift.url) {
      const link = element("a", "btn btn-ghost btn-sm", copy.open);
      Object.assign(link, { href: gift.url, target: "_blank", rel: "noopener noreferrer" });
      link.setAttribute("aria-label", `${copy.open}: ${gift.title[language]}`);
      row.append(link);
    } else {
      row.append(element("span", "gift-locked", copy.locked));
    }
    return row;
  }

  async function badgeItem(title: string, note: string, theme: string, icon: string, organizer: string, won: boolean, special = false) {
    const { badgeCanvas } = await import("./art/badge.ts");
    const badge = { title, organizer, theme, icon, locked: !won, special };
    const row = element("li", `badge-item${won ? " won" : ""}${special ? " special" : ""}`, "");
    const art = await badgeCanvas(badge, 480);
    art.setAttribute("aria-hidden", "true");
    const pin = element("div", "pin", "");
    pin.append(art);
    if (won) import("./motion.ts").then(({ tilt }) => tilt(pin, 26)).catch(() => {});
    row.append(pin, element("p", "badge-name", title), element("p", "badge-note", note));
    if (won) {
      const button = element("button", "", copy.download);
      button.type = "button";
      button.setAttribute("aria-label", `${copy.download}: ${title}`);
      button.onclick = async () => {
        const png = await new Promise<Blob | null>(async (resolve) => (await badgeCanvas(badge, 1024)).toBlob(resolve, "image/png"));
        if (!png) { status.textContent = copy.failed; return; }
        const url = URL.createObjectURL(png);
        Object.assign(document.createElement("a"), { href: url, download: `${title}.png` }).click();
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      };
      row.append(button);
    }
    return row;
  }

  async function load() {
    try {
      const { gifts, badges: earned, organizer, special } = await new WorkshopApi(api).post<Answer>("/gifts", { tokens: tokensFor(token) });
      root.hidden = !gifts.length && !earned.length;
      root.querySelector<HTMLElement>("[data-gift-box]")!.hidden = !gifts.length;
      list.replaceChildren(...gifts.map(item));
      root.querySelector("[data-gift-progress]")!.textContent = fill(copy.progress, { got: earned.filter((badge) => badge.earned).length, total: earned.length });
      const items = earned.map((badge) => badgeItem(badge.title[language], badge.earned ? formatDate(badge.startsAt, language, badge.timeZone) : copy.onClaim, badge.theme, badge.icon, organizer, badge.earned));
      if (special) items.push(badgeItem(copy.special, special.have >= special.total ? copy.specialWon : fill(copy.needs, { n: special.total }), "graphite", "crown", organizer, special.have >= special.total, true));
      const shown = await Promise.all(items);
      for (const rows of [shown, [...list.children] as HTMLElement[]]) rows.forEach((row, i) => row.style.setProperty("--i", String(Math.min(i, 10))));
      badges.replaceChildren(...shown);
      const won = earned.filter((badge) => badge.earned).length;
      requestAnimationFrame(() => root.querySelector<HTMLElement>("[data-gift-bar]")!.style.setProperty("--done", String(earned.length ? won / earned.length : 0)));
      status.textContent = "";
    } catch (error) {
      // Without the list there is nothing to show; the certificate is already on screen.
      status.textContent = errorText(error, text, language);
    }
  }

  keep.checked = remembered().includes(token);
  keep.onchange = () => { rememberToken(token, keep.checked); load(); };
  await load();
}
