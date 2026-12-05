// Client of the workshops server (meowpany-workshops). Every call it makes is safe to repeat, so a
// dropped connection is retried; a refusal is not.

export type Status = "provisional" | "verified" | "observed" | "void";
export type WorkshopEvent = {
  code: string; kind: "workshop" | "talk"; title: { es: string; en: string }; place: string; startsAt: number; minutes: number;
  timeZone: string; opensAt: number; closesAt: number; deletedAt: number; theme: string; icon: string;
  organizer: { name: string; logo: string | null; contact: string; sponsor: string | null; sponsorLogo: string | null; partners?: { name: string; logo: string | null }[] };
};
export type Certificate = { name: string; number: number; status: Status; publicCode: string; event: WorkshopEvent };
export type Lookup = { state: "early" | "open" | "closed" | "full"; consentVersion: string; event: WorkshopEvent };
export type Verification = { status: Status; initials: string; title: { es: string; en: string }; startsAt: number; timeZone: string };

/** An answer from the server that is not a success, or "offline" when there was none. */
export class ApiError extends Error {
  readonly code: string;
  readonly data: Record<string, any>;
  constructor(code: string, data: Record<string, any> = {}) {
    super(code);
    this.code = code;
    this.data = data;
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export class WorkshopApi {
  readonly base: string;
  readonly tries: number;
  readonly pause: number;

  constructor(base: string, options: { tries?: number; pause?: number } = {}) {
    this.base = base;
    this.tries = options.tries ?? 3;
    this.pause = options.pause ?? 1200;
  }

  get<T>(path: string, init: RequestInit = {}): Promise<T> {
    return this.send<T>(path, init);
  }

  post<T>(path: string, body: unknown): Promise<T> {
    return this.send<T>(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  }

  private async send<T>(path: string, init: RequestInit): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      const timeout = new AbortController();
      const timer = setTimeout(() => timeout.abort(), 15_000);
      let response: Response | undefined;
      let body: any;
      try {
        response = await fetch(`${this.base}${path}`, { ...init, signal: timeout.signal, credentials: "omit", referrerPolicy: "no-referrer" });
        body = await response.json();
      } catch {
        response = undefined;
      } finally {
        clearTimeout(timer);
      }
      if (response?.ok) return body as T;
      if (response && response.status < 500) throw new ApiError(body?.error ?? "other", body ?? {});
      if (attempt === this.tries) throw new ApiError(response ? "other" : "offline");
      await wait(this.pause * attempt);
    }
  }
}
