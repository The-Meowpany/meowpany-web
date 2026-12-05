// Shows a certificate in its card (src/components/CertificateCard.astro).
import qrcode from "qrcode-generator";
import { imagePdf } from "./pdf.ts";
import type { WorkshopCopy } from "../content/workshop-copy.ts";
import { ApiError, WorkshopApi, type Certificate } from "../services/workshops-api.ts";
import { errorText, formatDate, formatLength, groupCode, organizersOf } from "./workshop-ui.ts";

export type Cell = [label: string, value: string];
export type Sheet = {
  heading: string; given: string; name: string; took: string; title: string; status: string; statusText: string;
  cells: Cell[]; code: string; scan: string; mark: string; verifyUrl: string; qr: boolean[][];
  logos: string[]; theme: string; icon: string; kind: string; organizer: string;
};

export function qrMatrix(text: string): boolean[][] {
  const qr = qrcode(0, "M");
  qr.addData(text);
  qr.make();
  return Array.from({ length: qr.getModuleCount() }, (_, y) => Array.from({ length: qr.getModuleCount() }, (_, x) => qr.isDark(y, x)));
}

/** Everything printed on a certificate, the same for the page and the PDF. */
export function sheetOf(cert: Certificate, text: WorkshopCopy, lang: "es" | "en", verifyPage: string): Sheet {
  const { event } = cert;
  const copy = text.certificate;
  const verifyUrl = `${verifyPage}#${cert.publicCode}`;
  return {
    heading: copy.heading, given: copy.given, name: cert.name, took: copy.took[event.kind], title: event.title[lang],
    status: text.status[cert.status], statusText: text.statusText[cert.status],
    cells: [
      [copy.date, formatDate(event.startsAt, lang, event.timeZone)], [copy.place, event.place],
      [copy.length, formatLength(event.minutes, copy)], [copy.organizer, organizersOf(event, lang)],
      ...(event.organizer.sponsor ? [[copy.sponsor, event.organizer.sponsor] as Cell] : []),
    ],
    code: groupCode(cert.publicCode), scan: copy.scan,
    // Anything that is not verified is marked, so a saved PDF never passes for a final one.
    mark: cert.status === "provisional" ? copy.draftMark : cert.status === "observed" ? text.status.observed.toUpperCase() : "",
    verifyUrl, qr: qrMatrix(verifyUrl),
    logos: [event.organizer.logo, ...(event.organizer.partners ?? []).map((partner) => partner.logo), event.organizer.sponsorLogo].filter((logo): logo is string => Boolean(logo)),
    theme: event.theme, icon: event.icon, kind: text.kind[event.kind], organizer: event.organizer.name,
  };
}

/** `fresh` is the moment someone gets it, which is celebrated. */
export function showCertificate(root: HTMLElement, cert: Certificate, token: string, fresh = false) {
  const { lang = "es", api = "", verify = "", page = "" } = root.dataset;
  const text = JSON.parse(root.dataset.text!) as WorkshopCopy;
  const language = lang === "en" ? "en" : "es";
  const at = (name: string) => root.querySelector<HTMLElement>(`[data-${name}]`)!;
  const verifyPage = new URL(verify, location.href).href;
  const write = (current: Certificate) => {
    const sheet = sheetOf(current, text, language, verifyPage);
    root.dataset.status = current.status;
    at("name").textContent = sheet.name;
    at("took").textContent = sheet.took;
    at("title").textContent = sheet.title;
    at("status-label").textContent = sheet.status;
    at("status-text").textContent = sheet.statusText;
    at("cells").replaceChildren(...[...sheet.cells, [text.certificate.code, sheet.code] as Cell].map(([label, value]) => {
      const cell = document.createElement("div");
      cell.append(Object.assign(document.createElement("dt"), { textContent: label }), Object.assign(document.createElement("dd"), { textContent: value }));
      return cell;
    }));
    at("pdf").hidden = current.status === "void";
    return sheet;
  };
  const draw = async (sheet: Sheet, pixels: number) => (await import("./art/certificate.ts")).drawCertificate(sheet, pixels);
  const show = (current: Certificate) => {
    const sheet = write(current);
    // The text is already there; the drawing joins it when it is ready.
    draw(sheet, 1754).then((canvas) => at("art").replaceChildren(canvas)).catch(() => { at("art").hidden = true; });
    return sheet;
  };
  root.hidden = false;
  show(cert);
  import("./motion.ts").then(async ({ confetti, tilt }) => {
    tilt(at("art"), 8);
    if (!fresh) return;
    const { themeOf } = await import("./art/themes.ts");
    const theme = themeOf(cert.event.theme);
    confetti([theme.main, theme.light, theme.metal[1], theme.metal[0], "#ca678e"], at("art"));
  }).catch(() => {});
  import("./gifts.ts").then(({ showGifts }) => showGifts(root, token)).catch(() => {});

  const link = `${new URL(page, location.href).href}#${token}`;
  const note = at("note");
  at("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(link);
      note.textContent = text.certificate.copied;
    } catch {
      note.textContent = link;
    }
  };
  const button = at("pdf") as HTMLButtonElement;
  let shown = cert.status;
  button.onclick = async () => {
    button.disabled = true;
    note.textContent = text.certificate.pdfMaking;
    try {
      // The status is asked again: one voided a minute ago must not be downloaded as valid.
      const current = await new WorkshopApi(api).get<Certificate>("/certificate", { headers: { Authorization: `Bearer ${token}` } });
      const sheet = current.status === shown ? write(current) : show(current);
      shown = current.status;
      if (current.status === "void") { note.textContent = sheet.statusText; return; }
      const canvas = await draw(sheet, 2339);
      const jpeg = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
      if (!jpeg) throw new Error("The page could not be drawn");
      const lines = [sheet.heading, sheet.given, sheet.name, sheet.took, sheet.title, ...sheet.cells.map(([label, value]) => `${label}: ${value}`), sheet.status, sheet.statusText, sheet.code, sheet.verifyUrl];
      const pdf = imagePdf(new Uint8Array(await jpeg.arrayBuffer()), canvas, lines, `${sheet.heading}: ${sheet.title}`, language);
      const url = URL.createObjectURL(pdf);
      Object.assign(document.createElement("a"), { href: url, download: `${language === "es" ? "certificado" : "certificate"}-${current.publicCode}.pdf` }).click();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      note.textContent = "";
    } catch (error) {
      note.textContent = error instanceof ApiError ? errorText(error, text, language) : text.certificate.pdfError;
    } finally {
      button.disabled = false;
    }
  };
}
