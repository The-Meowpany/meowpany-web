// Where the site's forms deliver what visitors send. The forms only know the LeadSink contract;
// the adapter is chosen from src/content/site.ts, so changing provider never touches a form.

import { callBackend, type Busy } from "./backend.ts";

export type LeadKind = "quote" | "prototype" | "estimate" | "audit" | "call" | "partner" | "guide" | "diagnosis" | "newsletter" | "referral" | "event";

export type Lead = {
  kind: LeadKind;
  language: string;
  name: string;
  email: string;
  company?: string;
  phone?: string;
  message?: string;
  /** Extra answers, shown as "label: value" lines in the message the team receives. */
  details?: Record<string, string | number | boolean | undefined>;
};

/** "sent": the team has it. "drafted": the visitor's email app opened with it, ready to send. */
export type Delivery = "sent" | "drafted";

export interface LeadSink {
  send(lead: Lead): Promise<Delivery>;
}

const SUBJECTS: Record<LeadKind, string> = {
  quote: "Quote request",
  prototype: "First working version request",
  estimate: "Project estimate",
  audit: "Website audit",
  call: "Call request",
  partner: "Partner application",
  guide: "Guide download",
  diagnosis: "Diagnosis result",
  newsletter: "Newsletter sign-up",
  referral: "Referral link",
  event: "Talk sign-up",
};

export const subjectOf = (lead: Lead) =>
  `${SUBJECTS[lead.kind]} · ${lead.company?.trim() || lead.name.trim() || lead.email}`;

/** Plain-text body shared by every adapter, so the team reads the same thing whatever the channel. */
export function bodyOf(lead: Lead): string {
  const lines = [
    `Name: ${lead.name}`,
    `Email: ${lead.email}`,
    lead.company && `Company: ${lead.company}`,
    lead.phone && `Phone: ${lead.phone}`,
    `Language: ${lead.language}`,
    ...Object.entries(lead.details ?? {})
      .filter(([, value]) => value !== undefined && value !== "")
      .map(([label, value]) => `${label}: ${value}`),
  ].filter(Boolean);
  return lead.message?.trim() ? `${lines.join("\n")}\n\n${lead.message.trim()}` : lines.join("\n");
}

/** Sends the lead to the company inbox through Web3Forms, which accepts requests from browsers. */
export class Web3FormsSink implements LeadSink {
  readonly accessKey: string;
  readonly endpoint: string;

  constructor(accessKey: string, endpoint = "https://api.web3forms.com/submit") {
    this.accessKey = accessKey;
    this.endpoint = endpoint;
  }

  async send(lead: Lead): Promise<Delivery> {
    const response = await fetch(this.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        access_key: this.accessKey,
        subject: subjectOf(lead),
        from_name: "The Meowpany website",
        name: lead.name,
        email: lead.email,
        message: bodyOf(lead),
        botcheck: false,
      }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.success) throw new Error(result.message ?? `HTTP ${response.status}`);
    return "sent";
  }
}

/** Sends the lead to the company's own Google Apps Script, which emails it and adds it to the sheet. */
export class BackendSink implements LeadSink {
  readonly url: string;
  readonly post?: typeof fetch;

  constructor(url: string, post?: typeof fetch) {
    this.url = url;
    this.post = post;
  }

  async send(lead: Lead): Promise<Delivery> {
    const reply = await callBackend(this.url, "lead", { ...lead, subject: subjectOf(lead), body: bodyOf(lead) }, this.post);
    if (!reply.ok) throw new Error(reply.error ?? "backend");
    return "sent";
  }
}

/** Opens the visitor's email app with the request written out. Needs no service at all. */
export class MailtoSink implements LeadSink {
  readonly address: string;
  readonly open: (url: string) => void;

  constructor(address: string, open = (url: string) => window.location.assign(url)) {
    this.address = address;
    this.open = open;
  }

  url(lead: Lead): string {
    const query = `subject=${encodeURIComponent(subjectOf(lead))}&body=${encodeURIComponent(bodyOf(lead))}`;
    return `mailto:${this.address}?${query}`;
  }

  async send(lead: Lead): Promise<Delivery> {
    this.open(this.url(lead));
    return "drafted";
  }
}

/** Web3Forms when it is configured, falling back to email if it is missing or fails. */
export class FallbackSink implements LeadSink {
  readonly primary: LeadSink | null;
  readonly fallback: LeadSink;

  constructor(primary: LeadSink | null, fallback: LeadSink) {
    this.primary = primary;
    this.fallback = fallback;
  }

  async send(lead: Lead): Promise<Delivery> {
    if (this.primary) {
      try {
        return await this.primary.send(lead);
      } catch {
        // The visitor still gets their request out, through their own email app.
      }
    }
    return this.fallback.send(lead);
  }
}

/** Adds what the page knows about the visit (who referred them, where they wrote from) to a lead. */
export class ContextSink implements LeadSink {
  readonly inner: LeadSink;
  readonly context: () => Record<string, string | undefined>;

  constructor(inner: LeadSink, context: () => Record<string, string | undefined>) {
    this.inner = inner;
    this.context = context;
  }

  send(lead: Lead): Promise<Delivery> {
    return this.inner.send({ ...lead, details: { ...lead.details, ...this.context() } });
  }
}

/**
 * Copies every lead to a follow-up spreadsheet (a Google Apps Script web app, see
 * docs/es/integraciones.md) once it has been delivered. The copy never delays or blocks the visitor.
 */
export class LogSink implements LeadSink {
  readonly inner: LeadSink;
  readonly url: string;
  readonly post: typeof fetch;

  constructor(inner: LeadSink, url: string, post: typeof fetch = (...args) => fetch(...args)) {
    this.inner = inner;
    this.url = url;
    this.post = post;
  }

  async send(lead: Lead): Promise<Delivery> {
    const delivery = await this.inner.send(lead);
    const row = { at: new Date().toISOString(), delivery, subject: subjectOf(lead), ...lead, details: lead.details ?? {} };
    // no-cors: the script answers from another origin and the answer is not needed.
    this.post(this.url, { method: "POST", mode: "no-cors", body: JSON.stringify(row) }).catch(() => {});
    return delivery;
  }
}

type Page = { leadLog?: string; newsletter?: string; backend?: string };
const page = (): Page => (typeof document === "undefined" ? {} : document.documentElement.dataset as Page);

/** The referral code this visitor arrived with, while it is fresh (90 days). */
function visit(): Record<string, string | undefined> {
  if (typeof location === "undefined") return {};
  let referral: string | undefined;
  try {
    const saved = JSON.parse(localStorage.getItem("mp:ref") ?? "null") as { code: string; at: number } | null;
    if (saved && Date.now() - saved.at < 90 * 86_400_000) referral = saved.code;
  } catch { /* no storage, no referral */ }
  return { Page: location.pathname, Referral: referral };
}

export function leadSink(config: { web3formsKey: string; email: string; log?: string }): LeadSink {
  const backend = page().backend;
  const service = backend ? new BackendSink(backend) : config.web3formsKey ? new Web3FormsSink(config.web3formsKey) : null;
  const delivered = new FallbackSink(service, new MailtoSink(config.email));
  // The script already writes the sheet.
  const log = backend ? "" : config.log ?? page().leadLog ?? "";
  return new ContextSink(log ? new LogSink(delivered, log) : delivered, visit);
}

/** Books a call in the team's calendar. "unavailable" when there is no service or it can't be reached. */
export async function bookCall(lead: Lead, start: Date): Promise<"booked" | "taken" | "unavailable"> {
  const backend = page().backend;
  if (!backend) return "unavailable";
  const full = { ...lead, details: { ...lead.details, ...visit() } };
  try {
    const reply = await callBackend(backend, "book", { ...full, start: start.toISOString(), subject: subjectOf(full), body: bodyOf(full) });
    return reply.ok ? "booked" : reply.error === "taken" || reply.error === "slot" ? "taken" : "unavailable";
  } catch {
    return "unavailable";
  }
}

/** The team's taken periods, when there is a calendar to ask. */
export async function takenTimes(): Promise<Busy> {
  const backend = page().backend;
  return backend ? (await import("./backend.ts")).busyTimes(backend) : [];
}

/**
 * Subscribes an address to the newsletter (the company's script, or Buttondown) when one is configured; the welcome emails
 * are set up there. Returns false when there is no newsletter service, so the caller can fall back.
 */
export async function subscribe(email: string, tag?: string, post: typeof fetch = (...args) => fetch(...args)): Promise<boolean> {
  const { backend, newsletter: user } = page();
  if (backend) {
    const language = document.documentElement.lang.startsWith("es") ? "es" : "en";
    return callBackend(backend, "subscribe", { email, tag, language }, post).then((reply) => reply.ok, () => false);
  }
  if (!user) return false;
  const body = new URLSearchParams({ email });
  if (tag) body.append("tag", tag);
  await post(`https://buttondown.com/api/emails/embed-subscribe/${encodeURIComponent(user)}`, { method: "POST", mode: "no-cors", body }).catch(() => {});
  return true;
}

/** Bots fill every field, people never see this one. */
export const isBot = (form: HTMLFormElement) =>
  Boolean((form.elements.namedItem("website") as HTMLInputElement | null)?.value);

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
