// Forms, agenda and newsletter of the site, on the company's own Google account (free). Setup steps
// are in docs/en/integrations.md. Paste this file and appsscript.json, which asks only for the
// permissions it needs, in the Apps Script editor of a spreadsheet and deploy it as a web app. The site only knows the deployment's URL.

// Names ending in an underscore are private: the pages this script serves cannot call them.

const COMPANY = "The Meowpany";
const INBOX = "themeowpany";
// The same hours as `availability` in src/site.ts. The script checks them again: it never trusts the browser.
const HOURS = { timeZone: "America/Montevideo", days: [1, 2, 3, 4, 5], from: 600, until: 1050, slot: 30, horizon: 21, notice: 24, closed: [] };
// Google's free plan sends 100 emails a day; invitations and confirmations are counted every 6 hours,
// the longest window the cache keeps.
const LIMITS = { perEmailHour: 5, perHour: 60, invites: 20, confirmations: 30, acknowledgements: 30 };
const MAILBOX = { quote: "cotizaciones", prototype: "primeraversion", estimate: "estimaciones", audit: "auditorias", call: "llamadas", partner: "socios", guide: "guias", diagnosis: "diagnosticos", newsletter: "novedades", referral: "referidos", event: "charlas" };
const SITE = "https://meowpany.us.ci";
// What "step" may say in the Proyectos tab, in order. The site shows the same list (src/lib/project.ts).
const STEPS = ["Pedido recibido", "Llamada", "Alcance por escrito", "Primera versión", "Usted decide", "En desarrollo", "Entregado"];
const PROJECTS = ["at", "token", "name", "email", "language", "step", "note", "preview", "updated"];
const REVIEWS = ["at", "token", "name", "email", "rating", "text", "may publish"];
const LEADS = ["at", "kind", "name", "email", "company", "phone", "language", "message", "Page", "Referral", "details", "status", "next step"];
const SUBSCRIBERS = ["at", "email", "language", "tag", "status", "token"];

const TEXT = {
  es: {
    confirmSubject: "Confirme su suscripción", confirmBody: "Alguien pidió recibir las novedades de The Meowpany en este correo. Si fue usted, confírmelo aquí:\n\n{url}\n\nSi no fue usted, ignore este mensaje.",
    confirmTitle: "Confirmar la suscripción", confirmButton: "Confirmar", confirmed: "Listo. Le escribimos con la próxima novedad.",
    leaveTitle: "Dejar de recibir novedades", leaveButton: "Darme de baja", left: "Listo. No le escribimos más.", unknown: "Este enlace ya no es válido.",
    footer: "Para darse de baja: {url}", call: "Llamada con The Meowpany",
    ackSubject: "Recibimos su pedido", ackBody: "Hola:\n\nRecibimos su pedido y le respondemos en menos de un día hábil.\n\nQué sigue:\n1. Lo leemos y, si falta algún dato, se lo preguntamos.\n2. Conversamos 30 minutos, sin costo. Si todavía no eligió horario: {book}\n3. En 72 horas desde que acordamos qué incluye, prueba la primera versión.\n\nPuede ver en qué paso está, cuando quiera, en su página privada:\n{page}\n\nEse enlace es solo suyo: no lo comparta. Si usted no hizo este pedido, ignore este mensaje.\n\nThe Meowpany\n{site}",
    remindSubject: "Mañana tenemos una llamada", remindBody: "Hola:\n\nLe recordamos la llamada con The Meowpany: {when} (hora de Uruguay).\n\nEl enlace de la videollamada está en la invitación de su calendario{meet}. Si necesita cambiar el horario, responda este correo.\n\nThe Meowpany\n{site}",
    book: "/agendar/", page: "/seguimiento/",
  },
  en: {
    confirmSubject: "Confirm your subscription", confirmBody: "Someone asked to receive news from The Meowpany at this address. If it was you, confirm here:\n\n{url}\n\nIf it wasn't you, ignore this message.",
    confirmTitle: "Confirm your subscription", confirmButton: "Confirm", confirmed: "Done. We'll write with the next update.",
    leaveTitle: "Stop receiving news", leaveButton: "Unsubscribe", left: "Done. We won't write again.", unknown: "This link is no longer valid.",
    footer: "To unsubscribe: {url}", call: "Call with The Meowpany",
    ackSubject: "We got your request", ackBody: "Hello,\n\nWe got your request and will reply within one business day.\n\nWhat comes next:\n1. We read it and ask if anything is missing.\n2. We talk for 30 minutes, free. If you haven't picked a time yet: {book}\n3. Within 72 hours of agreeing what it includes, you try the first version.\n\nYou can see where it stands, any time, on your private page:\n{page}\n\nThat link is only yours: please don't share it. If you didn't make this request, ignore this message.\n\nThe Meowpany\n{site}",
    remindSubject: "We have a call tomorrow", remindBody: "Hello,\n\nA reminder of your call with The Meowpany: {when} (Uruguay time).\n\nThe video link is in your calendar invitation{meet}. If you need another time, just reply to this email.\n\nThe Meowpany\n{site}",
    book: "/en/book/", page: "/en/track/",
  },
};
const langOf = (value) => (value === "en" ? "en" : "es");

function doPost(e) {
  try {
    const body = e.postData.contents;
    if (body.length > 20000) return answer({ ok: false, error: "size" });
    const request = JSON.parse(body);
    if (request.website) return answer({ ok: true }); // the hidden field only bots fill
    if (request.action === "review") return answer(allowed_("all", LIMITS.perHour, 3600) ? review_(request) : { ok: false, error: "limit" });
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
  if (action === "project") return answer(project_(e.parameter.token));
  if (action === "testimonials") return answer(testimonials_());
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
  if (found.getLastRow() === 0) {
    found.appendRow(columns);
    if (name === "Proyectos") found.getRange("F2:F").setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STEPS, true).build());
  }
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
  try { welcome_(request, email); } catch (error) { console.error(error); }
  return { ok: true };
}

const isToken_ = (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(String(value));

/** Opens the client's private page and tells them the request arrived. Never repeats what the form said: it could be used to write to others. */
function welcome_(request, email) {
  if (["quote", "prototype", "call", "estimate"].indexOf(request.kind) < 0) return;
  const lang = langOf(request.language);
  if (!allowed_("ack", LIMITS.acknowledgements, 21600) || !allowed_("ack:" + email, 1, 21600)) return;
  const list = sheet_("Proyectos", PROJECTS);
  const row = findRow_(list, 3, email);
  const token = row ? String(list.getRange(row, 2).getValue()) : Utilities.getUuid();
  if (!row) list.appendRow([new Date(), token, cell_(request.name, 120), cell_(email), lang, STEPS[0], "", "", new Date()]);
  const text = TEXT[lang];
  MailApp.sendEmail({
    to: email, name: COMPANY, replyTo: INBOX + "+contacto@gmail.com", subject: text.ackSubject,
    body: text.ackBody.replace("{book}", SITE + text.book).replace("{page}", SITE + text.page + "#" + token).replace("{site}", SITE),
  });
}

/** What the private page shows. The key is the only way in, and nothing but these fields comes out. */
function project_(token) {
  if (!isToken_(token) || !allowed_("project", 600, 3600)) return { ok: false, error: "unknown" };
  const list = sheet_("Proyectos", PROJECTS);
  const row = findRow_(list, 1, String(token));
  if (!row) return { ok: false, error: "unknown" };
  const value = list.getRange(row, 1, 1, PROJECTS.length).getValues()[0];
  const preview = String(value[7]);
  return {
    ok: true, name: String(value[2]).split(" ")[0], step: Math.max(0, STEPS.indexOf(String(value[5]))), note: String(value[6]).slice(0, 600),
    preview: /^https:\/\/[^\s"<>]+$/.test(preview) ? preview : "", updated: new Date(value[8]).getTime() || 0,
    reviewed: findRow_(sheet_("Opiniones", REVIEWS), 1, String(token)) > 0,
  };
}

/** One review per project, and only once it was delivered. */
function review_(request) {
  const token = String(request.token);
  const rating = Number(request.rating);
  if (!isToken_(token) || [1, 2, 3, 4, 5].indexOf(rating) < 0) return { ok: false, error: "invalid" };
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return { ok: false, error: "server" };
  try {
    const projects = sheet_("Proyectos", PROJECTS);
    const row = findRow_(projects, 1, token);
    if (!row || projects.getRange(row, 6).getValue() !== STEPS[STEPS.length - 1]) return { ok: false, error: "unknown" };
    const list = sheet_("Opiniones", REVIEWS);
    if (findRow_(list, 1, token)) return { ok: true };
    list.appendRow([new Date(), token, cell_(projects.getRange(row, 3).getValue(), 120), cell_(projects.getRange(row, 4).getValue()), rating, cell_(request.text, 1500), request.publish === true ? "sí" : "no"]);
  } finally {
    lock.releaseLock();
  }
  MailApp.sendEmail({ to: INBOX + "+contacto@gmail.com", name: COMPANY + " website", subject: "Nueva opinión: " + rating + " de 5", body: String(request.text || "").slice(0, 1500) + "\n\n¿Autoriza publicarla? " + (request.publish === true ? "Sí" : "No") });
  return { ok: true };
}

/** The opinions whose author allowed publishing them, newest first: only the fields the site shows. */
function testimonials_() {
  if (!allowed_("testimonials", LIMITS.perHour * 10, 3600)) return { ok: false, error: "limit" };
  const rows = sheet_("Opiniones", REVIEWS).getDataRange().getValues().slice(1);
  return {
    ok: true,
    testimonials: rows
      .filter((row) => String(row[6]) === "sí" && String(row[5]).trim() && Number(row[4]) >= 4)
      .slice(-20)
      .reverse()
      .map((row) => ({ name: String(row[2]), rating: Number(row[4]), text: String(row[5]).slice(0, 600), at: new Date(row[0]).getTime() || 0 })),
  };
}

/** Run once a day by a time trigger (Activadores): writes to whoever has a call the next day. Each call is marked, so running it twice sends nothing new. */
function remindCalls() {
  const now = new Date();
  const from = new Date(now.getTime() + 12 * 3600000), until = new Date(now.getTime() + 36 * 3600000);
  const titles = [TEXT.es.call, TEXT.en.call];
  const events = Calendar.Events.list("primary", { timeMin: from.toISOString(), timeMax: until.toISOString(), singleEvents: true, maxResults: 50 }).items || [];
  events.forEach((event) => {
    const lang = titles.indexOf(event.summary);
    const guest = (event.attendees || []).filter((person) => !person.self && person.responseStatus !== "declined")[0];
    const marks = (event.extendedProperties && event.extendedProperties.private) || {};
    if (lang < 0 || !guest || marks.reminded || !event.start.dateTime) return;
    Calendar.Events.patch({ extendedProperties: { private: { reminded: "1" } } }, "primary", event.id, { sendUpdates: "none" });
    const text = lang === 1 ? TEXT.en : TEXT.es;
    const when = Utilities.formatDate(new Date(event.start.dateTime), HOURS.timeZone, "dd/MM/yyyy HH:mm");
    MailApp.sendEmail({ to: guest.email, name: COMPANY, replyTo: INBOX + "+llamadas@gmail.com", subject: text.remindSubject, body: text.remindBody.replace("{when}", when).replace("{meet}", event.hangoutLink ? ": " + event.hangoutLink : "").replace("{site}", SITE) });
  });
}

/** The days without calls of a year: src/lib/holidays.ts, with a test that keeps both equal. */
function holidays_(year) {
  const day = (month, date) => new Date(Date.UTC(year, month - 1, date));
  const add = (date, days) => new Date(date.getTime() + days * 86400000);
  const toMonday = (date) => add(date, { 2: -1, 3: -2, 4: 4, 5: 3 }[date.getUTCDay()] || 0);
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const sunday = day(Math.floor((h + l - 7 * m + 114) / 31), ((h + l - 7 * m + 114) % 31) + 1);
  const dates = [[1, 1], [1, 6], [5, 1], [6, 19], [7, 18], [8, 25], [11, 2], [12, 24], [12, 25], [12, 31]].map((p) => day(p[0], p[1]))
    .concat([[4, 19], [5, 18], [10, 12]].map((p) => toMonday(day(p[0], p[1]))), [-48, -47, -6, -5, -4, -3, -2].map((days) => add(sunday, days)))
    .map((date) => date.toISOString().slice(0, 10));
  return dates.filter((date, i) => dates.indexOf(date) === i).sort();
}

/** Whether an instant is one of the agenda's slots, with enough notice. */
function isSlot_(start, now) {
  if (isNaN(start.getTime()) || start.getTime() % 60000) return false;
  const local = (format) => Utilities.formatDate(start, HOURS.timeZone, format);
  const minutes = Number(local("HH")) * 60 + Number(local("mm"));
  return HOURS.days.indexOf(Number(local("u")) % 7) >= 0
    && minutes >= HOURS.from && minutes <= HOURS.until && (minutes - HOURS.from) % HOURS.slot === 0
    && HOURS.closed.indexOf(local("yyyy-MM-dd")) < 0 && holidays_(Number(local("yyyy"))).indexOf(local("yyyy-MM-dd")) < 0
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

function findRow_(list, column, value) {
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
    const row = findRow_(list, 1, email);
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
  const row = /^[0-9a-f-]{36}$/.test(String(token)) ? findRow_(list, 5, String(token)) : 0;
  const lang = row ? langOf(list.getRange(row, 3).getValue()) : "es";
  const text = TEXT[lang];
  const title = action === "confirm" ? text.confirmTitle : text.leaveTitle;
  const content = row
    ? "<button onclick=\"this.disabled=true;google.script.run.withSuccessHandler(function(t){document.querySelector('main').textContent=t}).setSubscription('" + action + "','" + token + "')\">" + (action === "confirm" ? text.confirmButton : text.leaveButton) + "</button>"
    : "<p>" + text.unknown + "</p>";
  return HtmlService.createHtmlOutput("<style>body{font:17px/1.6 system-ui,sans-serif;display:grid;place-items:center;min-height:90vh;margin:0;color:#2b282d;text-align:center}button{font:600 17px system-ui;padding:14px 28px;border:0;border-radius:12px;background:#b14d78;color:#fff;cursor:pointer}</style><main><h1>" + title + "</h1>" + content + "</main>").setTitle(COMPANY).addMetaTag("viewport", "width=device-width, initial-scale=1");
}

/** A change by hand in the Proyectos tab dates itself. */
function onEdit(e) {
  const tab = e.range.getSheet();
  if (tab.getName() === "Proyectos" && e.range.getRow() > 1 && e.range.getColumn() >= 6 && e.range.getColumn() <= 8) tab.getRange(e.range.getRow(), 9).setValue(new Date());
}

function setSubscription(action, token) {
  const list = sheet_("Boletín", SUBSCRIBERS);
  const row = /^[0-9a-f-]{36}$/.test(String(token)) ? findRow_(list, 5, String(token)) : 0;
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
