// Forms, agenda and newsletter of the site, on the company's own Google account (free). Setup steps
// are in docs/en/integrations.md. Paste this file and appsscript.json, which asks only for the
// permissions it needs, in the Apps Script editor of a spreadsheet and deploy it as a web app. The site only knows the deployment's URL.

// Names ending in an underscore are private: the pages this script serves cannot call them.

const COMPANY = "The Meowpany";
const INBOX = "themeowpany";
// The same hours as `availability` in src/site.ts. The script checks them again: it never trusts the browser.
const HOURS = { timeZone: "America/Montevideo", days: [1, 2, 3, 4, 5], from: 600, until: 1050, slot: 30, horizon: 21, notice: 24, closed: ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01", "2027-01-06"] };
// Google's free plan sends 100 emails a day; invitations and confirmations are counted every 6 hours,
// the longest window the cache keeps.
const LIMITS = { perEmailHour: 5, perHour: 60, invites: 20, confirmations: 30 };
const MAILBOX = { quote: "cotizaciones", prototype: "primeraversion", estimate: "estimaciones", audit: "auditorias", call: "llamadas", partner: "socios", guide: "guias", diagnosis: "diagnosticos", newsletter: "novedades", referral: "referidos", event: "charlas" };
const LEADS = ["at", "kind", "name", "email", "company", "phone", "language", "message", "Page", "Referral", "details", "status", "next step"];
const SUBSCRIBERS = ["at", "email", "language", "tag", "status", "token"];

const TEXT = {
  es: {
    confirmSubject: "Confirme su suscripción", confirmBody: "Alguien pidió recibir las novedades de The Meowpany en este correo. Si fue usted, confírmelo aquí:\n\n{url}\n\nSi no fue usted, ignore este mensaje.",
    confirmTitle: "Confirmar la suscripción", confirmButton: "Confirmar", confirmed: "Listo. Le escribimos con la próxima novedad.",
    leaveTitle: "Dejar de recibir novedades", leaveButton: "Darme de baja", left: "Listo. No le escribimos más.", unknown: "Este enlace ya no es válido.",
    footer: "Para darse de baja: {url}", call: "Llamada con The Meowpany",
  },
  en: {
    confirmSubject: "Confirm your subscription", confirmBody: "Someone asked to receive news from The Meowpany at this address. If it was you, confirm here:\n\n{url}\n\nIf it wasn't you, ignore this message.",
    confirmTitle: "Confirm your subscription", confirmButton: "Confirm", confirmed: "Done. We'll write with the next update.",
    leaveTitle: "Stop receiving news", leaveButton: "Unsubscribe", left: "Done. We won't write again.", unknown: "This link is no longer valid.",
    footer: "To unsubscribe: {url}", call: "Call with The Meowpany",
  },
};
const langOf = (value) => (value === "en" ? "en" : "es");

function doPost(e) {
  try {
    const body = e.postData.contents;
    if (body.length > 20000) return answer({ ok: false, error: "size" });
    const request = JSON.parse(body);
    if (request.website) return answer({ ok: true }); // the hidden field only bots fill
    const email = String(request.email || "").trim().toLowerCase();
    if (email.length > 254 || !/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(email)) return answer({ ok: false, error: "email" });
    if (!allowed_("all", LIMITS.perHour, 3600) || !allowed_("from:" + email, LIMITS.perEmailHour, 3600)) return answer({ ok: false, error: "limit" });
    if (request.action === "lead") return answer(takeLead_(request, email));
    if (request.action === "book") return answer(book_(request, email));
    if (request.action === "subscribe") return answer(subscribe_(request, email));
    return answer({ ok: false, error: "action" });
  } catch (error) {
    console.error(error);
    return answer({ ok: false, error: "server" });
  }
}

function doGet(e) {
  const action = e.parameter.action;
  if (action === "busy") return answer({ ok: true, busy: busyTimes_(new Date()) });
  if (action === "confirm" || action === "leave") return page_(action, e.parameter.token);
  return answer({ ok: true });
}

const answer = (value) => ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);

/** Counts uses of a key in a fixed window. */
function allowed_(key, limit, seconds) {
  const cache = CacheService.getScriptCache();
  const hashed = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, key));
  const used = Number(cache.get(hashed) || 0);
  if (used >= limit) return false;
  cache.put(hashed, String(used + 1), seconds);
  return true;
}

/** Text as it goes to a cell: short, and never read as a formula. */
function cell_(value, max) {
  const text = String(value === undefined || value === null ? "" : value).slice(0, max || 500);
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

function sheet_(name, columns) {
  const book = SpreadsheetApp.getActive();
  const found = book.getSheetByName(name) || book.insertSheet(name);
  if (found.getLastRow() === 0) found.appendRow(columns);
  return found;
}

function takeLead_(request, email) {
  const details = request.details && typeof request.details === "object" ? request.details : {};
  const kind = Object.prototype.hasOwnProperty.call(MAILBOX, request.kind) ? request.kind : "quote";
  // The notice leaves first: if it fails, the site falls back to the visitor's own email app.
  MailApp.sendEmail({
    to: INBOX + "+" + MAILBOX[kind] + "@gmail.com", replyTo: email, name: COMPANY + " website",
    subject: String(request.subject || kind).replace(/[\r\n]+/g, " ").slice(0, 200),
    body: String(request.body || "").slice(0, 12000),
  });
  try {
    sheet_("Pedidos", LEADS).appendRow([
      new Date(), kind, cell_(request.name, 200), cell_(email), cell_(request.company, 200), cell_(request.phone, 40), langOf(request.language),
      cell_(request.message, 4000), cell_(details.Page, 200), cell_(details.Referral, 20), cell_(JSON.stringify(details), 4000), "new", "",
    ]);
  } catch (error) {
    console.error(error); // the request already reached the inbox
  }
  return { ok: true };
}

/** Whether an instant is one of the agenda's slots, with enough notice. */
function isSlot_(start, now) {
  if (isNaN(start.getTime()) || start.getTime() % 60000) return false;
  const local = (format) => Utilities.formatDate(start, HOURS.timeZone, format);
  const minutes = Number(local("HH")) * 60 + Number(local("mm"));
  return HOURS.days.indexOf(Number(local("u")) % 7) >= 0
    && minutes >= HOURS.from && minutes <= HOURS.until && (minutes - HOURS.from) % HOURS.slot === 0
    && HOURS.closed.indexOf(local("yyyy-MM-dd")) < 0
    && start.getTime() - now.getTime() >= HOURS.notice * 3600000
    && start.getTime() - now.getTime() <= (HOURS.horizon + 1) * 86400000;
}

/** Taken periods, without titles or any other detail of the calendar. */
function busyTimes_(now) {
  const until = new Date(now.getTime() + (HOURS.horizon + 1) * 86400000);
  return CalendarApp.getDefaultCalendar().getEvents(now, until)
    .filter((event) => !event.isAllDayEvent())
    .map((event) => [event.getStartTime().getTime(), event.getEndTime().getTime()]);
}

function book_(request, email) {
  const start = new Date(request.start);
  if (!isSlot_(start, new Date())) return { ok: false, error: "slot" };
  const end = new Date(start.getTime() + HOURS.slot * 60000);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return { ok: false, error: "server" };
  try {
    const taken = busyTimes_(new Date()).some((period) => period[0] < end.getTime() && period[1] > start.getTime());
    if (taken) return { ok: false, error: "taken" };
    if (!allowed_("invites", LIMITS.invites, 21600)) return { ok: false, error: "limit" };
    const name = String(request.name || "").replace(/[\r\n]+/g, " ").slice(0, 120);
    Calendar.Events.insert({
      summary: TEXT[langOf(request.language)].call,
      start: { dateTime: start.toISOString(), timeZone: HOURS.timeZone },
      end: { dateTime: end.toISOString(), timeZone: HOURS.timeZone },
      attendees: [{ email: email, displayName: name }],
      guestsCanInviteOthers: false,
      conferenceData: { createRequest: { requestId: Utilities.getUuid(), conferenceSolutionKey: { type: "hangoutsMeet" } } },
    }, "primary", { conferenceDataVersion: 1, sendUpdates: "all" });
  } finally {
    lock.releaseLock();
  }
  // The call is booked either way; a failed notice must not make the site ask for it again.
  try { takeLead_(request, email); } catch (error) { console.error(error); }
  return { ok: true };
}

function findSubscriber_(list, column, value) {
  const rows = list.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) if (String(rows[i][column]) === value) return i + 1;
  return 0;
}

function subscribe_(request, email) {
  const lang = langOf(request.language);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return { ok: false, error: "server" };
  let token = Utilities.getUuid();
  try {
    const list = sheet_("Boletín", SUBSCRIBERS);
    const row = findSubscriber_(list, 1, email);
    // The answer is always the same, so nobody can find out who is subscribed.
    if (row && list.getRange(row, 5).getValue() === "confirmed") return { ok: true };
    if (!allowed_("confirmations", LIMITS.confirmations, 21600)) return { ok: false, error: "limit" };
    if (row) token = String(list.getRange(row, 6).getValue());
    if (row) list.getRange(row, 5).setValue("pending");
    else list.appendRow([new Date(), cell_(email), lang, cell_(request.tag, 20), "pending", token]);
  } finally {
    lock.releaseLock();
  }
  const url = ScriptApp.getService().getUrl() + "?action=confirm&token=" + token;
  MailApp.sendEmail({ to: email, name: COMPANY, subject: TEXT[lang].confirmSubject, body: TEXT[lang].confirmBody.replace("{url}", url) });
  return { ok: true };
}

/** Confirming and leaving take a click on the page: mail scanners open every link they see. */
function page_(action, token) {
  const list = sheet_("Boletín", SUBSCRIBERS);
  const row = /^[0-9a-f-]{36}$/.test(String(token)) ? findSubscriber_(list, 5, String(token)) : 0;
  const lang = row ? langOf(list.getRange(row, 3).getValue()) : "es";
  const text = TEXT[lang];
  const title = action === "confirm" ? text.confirmTitle : text.leaveTitle;
  const content = row
    ? "<button onclick=\"this.disabled=true;google.script.run.withSuccessHandler(function(t){document.querySelector('main').textContent=t}).setSubscription('" + action + "','" + token + "')\">" + (action === "confirm" ? text.confirmButton : text.leaveButton) + "</button>"
    : "<p>" + text.unknown + "</p>";
  return HtmlService.createHtmlOutput("<style>body{font:17px/1.6 system-ui,sans-serif;display:grid;place-items:center;min-height:90vh;margin:0;color:#2b282d;text-align:center}button{font:600 17px system-ui;padding:14px 28px;border:0;border-radius:12px;background:#b14d78;color:#fff;cursor:pointer}</style><main><h1>" + title + "</h1>" + content + "</main>").setTitle(COMPANY).addMetaTag("viewport", "width=device-width, initial-scale=1");
}

function setSubscription(action, token) {
  const list = sheet_("Boletín", SUBSCRIBERS);
  const row = /^[0-9a-f-]{36}$/.test(String(token)) ? findSubscriber_(list, 5, String(token)) : 0;
  if (!row) return TEXT.es.unknown;
  const text = TEXT[langOf(list.getRange(row, 3).getValue())];
  if (action !== "leave") {
    if (list.getRange(row, 5).getValue() !== "left") list.getRange(row, 5).setValue("confirmed");
    return text.confirmed;
  }
  list.getRange(row, 5).setValue("left");
  return text.left;
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu(COMPANY)
    .addItem("Enviar boletín en español", "sendSpanish").addItem("Enviar boletín en inglés", "sendEnglish").addToUi();
}
function sendSpanish() { sendNewsletter_("es"); }
function sendEnglish() { sendNewsletter_("en"); }

/** Sends what the "Envío" tab says (subject in B1, text in B2) to every confirmed subscriber of a language. */
function sendNewsletter_(lang) {
  const ui = SpreadsheetApp.getUi();
  const draft = sheet_("Envío", ["Asunto", ""]);
  if (!draft.getRange(2, 1).getValue()) draft.getRange(2, 1).setValue("Texto");
  const subject = String(draft.getRange(1, 2).getValue()).trim();
  const body = String(draft.getRange(2, 2).getValue()).trim();
  if (!subject || !body) return ui.alert("Complete la pestaña «Envío»: el asunto en B1 y el texto en B2.");
  const list = sheet_("Boletín", SUBSCRIBERS);
  const people = list.getDataRange().getValues().slice(1).filter((row) => row[4] === "confirmed" && langOf(row[2]) === lang);
  const quota = MailApp.getRemainingDailyQuota();
  if (people.length > quota) return ui.alert("Son " + people.length + " suscriptores y hoy quedan " + quota + " envíos. Pruebe mañana.");
  if (!people.length) return ui.alert("No hay suscriptores confirmados en ese idioma.");
  if (ui.alert("¿Enviar «" + subject + "» a " + people.length + " suscriptores?", ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  const base = ScriptApp.getService().getUrl();
  people.forEach((row) => {
    const leave = TEXT[lang].footer.replace("{url}", base + "?action=leave&token=" + row[5]);
    MailApp.sendEmail({ to: row[1], name: COMPANY, subject: subject, body: body + "\n\n" + leave });
  });
  ui.alert("Enviado a " + people.length + ".");
}
