// Business details shown across the site. The WhatsApp number is the founder's personal line,
// presented here as the company's direct WhatsApp channel; while it is empty, the buttons are hidden.
export const site = {
  name: "The Meowpany",
  // The public contact address: an alias of the company Gmail (see inbox below).
  email: "themeowpany+contacto@gmail.com",
  whatsapp: "59892955928", // International format without "+" or spaces.
  whatsappDisplay: "+598 92 955 928",
  linkedin: "https://www.linkedin.com/company/meowpany",
  city: "Uruguay",
  // First year of work: the hero reads the years in business from it.
  founded: 2017,
  // Public link to the Google Business Profile reviews. Empty until the profile has real reviews:
  // the reviews block only appears once this is set.
  googleReviews: "",
};

// The site is static, so the forms rely on services that work straight from the browser. Every key
// here is public by design (each service ties it to the site's domain); none of them is a secret.
// While a value is empty, that feature falls back to email (see src/services/leads.ts).
export const services = {
  // Google Apps Script web app (integrations/google/Code.js) on the company's account: forms, agenda and
  // newsletter, free and without other services. It takes precedence over the ones below.
  backend: "https://script.google.com/macros/s/AKfycbxBdZqLvN3-5jmlLxoKd32NdIACypjCnYbrLBBXcVvlC8UAaStwmX1e2dIwgJhMDkU/exec",
  // Cloudflare Web Analytics token: visits without cookies or personal identifiers (free plan).
  analytics: "48619dd7ceb540e2b96ab49c7b9a2c1e",
  // Codes search engines ask for to verify the site (the content of their meta tag).
  googleVerification: "ZpYglzM-wVjEJnVsvRfkZQ8-CshTctk8p6wYuX87TQM",
  bingVerification: "",
  // Web3Forms delivers form submissions to the company inbox (https://web3forms.com, free plan).
  web3formsKey: "",
  // Cal.com public booking link, e.g. "https://cal.com/meowpany/30min" (free plan).
  bookingUrl: "",
  // Google PageSpeed Insights API key (free), restricted to the site's domain. Without one Google
  // usually refuses with "quota exceeded", and the audit page offers email instead.
  pagespeedKey: "",
  // Buttondown username (https://buttondown.com, free plan). With it, newsletter sign-ups and guide
  // downloads that ticked the newsletter box are subscribed there, where the welcome emails are set up.
  newsletter: "",
  // Google Apps Script web app URL that appends every form request to a follow-up spreadsheet
  // (docs/es/integraciones.md has the script). Empty: requests only reach the inbox.
  leadLog: "",
  // Address of the workshops server (meowpany-workshops repository), without a final slash. Empty: the registration
  // pages say they are not available yet. In development the local server is used.
  workshopsApi: import.meta.env?.DEV ? "http://localhost:8787" : "https://meowpany-workshops.meowpany-workshops.workers.dev",
};

// When calls can be booked, in the team's time zone. The agenda shows these slots in the visitor's
// own time zone; a request is confirmed by email, since a static site cannot lock a slot.
export const availability = {
  timeZone: "America/Montevideo",
  days: [1, 2, 3, 4, 5], // Monday to Friday
  from: "10:00",
  until: "17:30", // last start, for calls that end at 18:00
  slotMinutes: 30,
  horizonDays: 21,
  noticeHours: 24,
  closed: [] as string[], // vacations and other days off; public holidays are already known
};

// One Gmail inbox, one alias per channel. Gmail delivers user+anything@gmail.com to user@gmail.com
// and keeps the full address in "To", so a filter per alias files each message under its own label
// (docs/es/email.md lists the aliases and the filters).
export const INBOX_USER = "themeowpany";
export type Mailbox = "contacto" | "cotizaciones" | "primeraversion" | "llamadas" | "estimaciones" | "auditorias" | "privacidad" | "socios" | "guias" | "diagnosticos" | "novedades" | "referidos" | "charlas";
export const inbox = (mailbox: Mailbox) => `${INBOX_USER}+${mailbox}@gmail.com`;

export const whatsappLink = (text: string) =>
  site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}` : "";
