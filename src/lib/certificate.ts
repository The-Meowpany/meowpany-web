// Shows a certificate in its card (src/components/CertificateCard.astro).
import qrcode from "qrcode-generator";
import type { WorkshopCopy } from "../workshops.ts";
import { ApiError, errorText, formatDate, formatLength, groupCode, request, type Certificate } from "./workshops.ts";

export type Cell = [label: string, value: string];
export type Sheet = {
  heading: string; given: string; name: string; took: string; title: string; status: string; statusText: string;
  cells: Cell[]; code: string; scan: string; mark: string; verifyUrl: string; qr: boolean[][];
  logos: string[];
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
      [copy.length, formatLength(event.minutes, copy)], [copy.organizer, event.organizer.name],
      ...(event.organizer.sponsor ? [[copy.sponsor, event.organizer.sponsor] as Cell] : []),
    ],
    code: groupCode(cert.publicCode), scan: copy.scan,
    // Anything that is not verified is marked, so a saved PDF never passes for a final one.
    mark: cert.status === "provisional" ? copy.draftMark : cert.status === "observed" ? text.status.observed.toUpperCase() : "",
    verifyUrl, qr: qrMatrix(verifyUrl),
    logos: [event.organizer.logo, event.organizer.sponsorLogo].filter((logo): logo is string => Boolean(logo)),
  };
}

function qrPath(matrix: boolean[][]): string {
  return matrix.flatMap((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : ""))).join("");
}

export function showCertificate(root: HTMLElement, cert: Certificate, token: string) {
  const { lang = "es", api = "", verify = "", page = "" } = root.dataset;
  const text = JSON.parse(root.dataset.text!) as WorkshopCopy;
  const language = lang === "en" ? "en" : "es";
  const at = (name: string) => root.querySelector<HTMLElement>(`[data-${name}]`)!;
  const verifyPage = new URL(verify, location.href).href;
  const draw = (current: Certificate) => {
    const sheet = sheetOf(current, text, language, verifyPage);
    root.dataset.status = current.status;
    at("name").textContent = sheet.name;
    at("took").textContent = sheet.took;
    at("title").textContent = sheet.title;
    at("status-label").textContent = sheet.status;
    at("status-text").textContent = sheet.statusText;
    at("code").textContent = sheet.code;
    at("cells").replaceChildren(...sheet.cells.map(([label, value]) => {
      const cell = document.createElement("div");
      const term = document.createElement("dt");
      const detail = document.createElement("dd");
      term.textContent = label;
      detail.textContent = value;
      cell.append(term, detail);
      return cell;
    }));
    at("logos").replaceChildren(...sheet.logos.map((src) => Object.assign(new Image(), { src, alt: "" })));
    const svg = at("qr") as unknown as SVGElement;
    svg.setAttribute("viewBox", `-2 -2 ${sheet.qr.length + 4} ${sheet.qr.length + 4}`);
    svg.querySelector("path")!.setAttribute("d", qrPath(sheet.qr));
    at("pdf").hidden = current.status === "void";
    return sheet;
  };
  draw(cert);
  root.hidden = false;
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
  button.onclick = async () => {
    button.disabled = true;
    note.textContent = text.certificate.pdfMaking;
    try {
      // The status is asked again: one voided a minute ago must not be downloaded as valid.
      const current = await request<Certificate>(api, "/certificate", { headers: { Authorization: `Bearer ${token}` } });
      const sheet = draw(current);
      if (current.status === "void") { note.textContent = sheet.statusText; return; }
      const { certificatePdf } = await import("./certificatePdf.ts");
      const url = URL.createObjectURL(await certificatePdf(sheet, language));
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
