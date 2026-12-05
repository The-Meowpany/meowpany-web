// A one-page A4 landscape PDF holding a full-page JPEG, with its text underneath so it can be selected and read
// aloud. Written by hand because a PDF library would weigh more than the rest of the page.
export const A4 = { width: 841.89, height: 595.28 };

/** Text as a PDF string in the standard encoding; what that encoding lacks becomes a question mark. */
export function pdfText(text: string): string {
  const extra: Record<string, number> = { "–": 0x96, "—": 0x97, "‘": 0x91, "’": 0x92, "“": 0x93, "”": 0x94, "€": 0x80 };
  return `<${[...text.normalize("NFC")].map((char) => {
    const code = extra[char] ?? (char.codePointAt(0)! <= 0xff ? char.codePointAt(0)! : 0x3f);
    return code.toString(16).padStart(2, "0");
  }).join("")}>`;
}

/** A PDF title in UTF-16, which holds any alphabet. */
const pdfTitle = (text: string) => `<feff${[...Array(text.length).keys()].map((i) => text.charCodeAt(i).toString(16).padStart(4, "0")).join("")}>`;

export function imagePdf(jpeg: Uint8Array<ArrayBuffer>, size: { width: number; height: number }, lines: string[], title: string, lang: string): Blob {
  const hidden = lines.map((line, i) => `BT 3 Tr /F1 12 Tf 60 ${550 - i * 22} Td ${pdfText(line)} Tj ET`).join("\n");
  const content = `q ${A4.width} 0 0 ${A4.height} 0 0 cm /Im1 Do Q\n${hidden}`;
  const objects: (string | [string, Uint8Array<ArrayBuffer>])[] = [
    `<< /Type /Catalog /Pages 2 0 R /Lang (${lang}) /ViewerPreferences << /DisplayDocTitle true >> >>`,
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${A4.width} ${A4.height}] /Contents 4 0 R /Resources << /XObject << /Im1 5 0 R >> /Font << /F1 6 0 R >> >> >>`,
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    [`<< /Type /XObject /Subtype /Image /Width ${size.width} /Height ${size.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg],
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
    `<< /Title ${pdfTitle(title)} >>`,
  ];
  // Everything but the image is ASCII, so a string's length is its length in bytes.
  const parts: (string | Uint8Array<ArrayBuffer>)[] = ["%PDF-1.5\n"];
  let offset = parts[0].length;
  const add = (part: string | Uint8Array<ArrayBuffer>) => { parts.push(part); offset += part.length; };
  const offsets = objects.map((object, i) => {
    const start = offset;
    add(`${i + 1} 0 obj\n`);
    if (typeof object === "string") add(object);
    else { add(`${object[0]}\nstream\n`); add(object[1]); add("\nendstream"); }
    add("\nendobj\n");
    return start;
  });
  const xref = offset;
  add(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((at) => `${String(at).padStart(10, "0")} 00000 n \n`).join("")}`);
  add(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: "application/pdf" });
}
