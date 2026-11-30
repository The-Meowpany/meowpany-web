// Checks a gift's file before it is loaded: the content has to be what the extension says.
import { extname } from "node:path";

const MAX_FILE = 10_000_000;
const SVG_TAGS = new Set(["svg", "g", "path", "circle", "ellipse", "rect", "line", "polyline", "polygon", "text", "tspan", "title", "desc", "defs", "lineargradient", "radialgradient", "stop", "clippath", "mask", "use"]);

const starts = (bytes, hex, at = 0) => bytes.toString("hex", at, at + hex.length / 2) === hex;

/** Drawings only: anything that could run code, load something from outside or hide markup is refused. */
export function svgProblem(text) {
  if (/<!|<\?(?!xml\s)|&(?!(amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)/i.test(text)) return "declarations, comments and entities are not allowed";
  if (!/^\s*(<\?xml[^>]*\?>\s*)?<svg[\s>]/i.test(text)) return "it is not an SVG";
  for (const [, tag] of text.matchAll(/<\/?\s*([^\s/>]+)/g)) {
    if (tag !== "?xml" && !SVG_TAGS.has(tag.toLowerCase())) return `<${tag}> is not allowed`;
  }
  if (/[\s"'/]on[a-z]+\s*=/i.test(text)) return "event attributes are not allowed";
  if (/(href|src)\s*=\s*(?!["']#)/i.test(text)) return "links to anything outside the drawing are not allowed";
  if (/url\(\s*["']?(?!["']?#)|javascript:|@import|&#/i.test(text)) return "outside references and encoded text are not allowed";
  return null;
}

export function checkFile(name, bytes) {
  const extension = extname(name).slice(1).toLowerCase();
  const fail = (why) => { throw new Error(`${name}: ${why}`); };
  if (!bytes.length || bytes.length > MAX_FILE) fail("files must have between 1 byte and 10 MB");
  if (extension === "png") return starts(bytes, "89504e470d0a1a0a") || fail("not a PNG");
  if (extension === "webp") return (starts(bytes, "52494646") && starts(bytes, "57454250", 8)) || fail("not a WebP");
  if (extension === "pdf") {
    if (!starts(bytes, "255044462d")) fail("not a PDF");
    if (/\/(JavaScript|JS|Launch|EmbeddedFile|OpenAction)\b/.test(bytes.toString("latin1"))) fail("PDFs with scripts, actions or attachments are not allowed");
    return true;
  }
  if (extension === "stl") {
    const binary = bytes.length >= 84 && bytes.length === 84 + bytes.readUInt32LE(80) * 50;
    return binary || /^solid\b[\s\S]*\bendsolid\b/.test(bytes.toString("latin1")) || fail("not an STL");
  }
  if (extension === "svg") {
    const problem = svgProblem(bytes.toString("utf8"));
    return problem ? fail(problem) : true;
  }
  return fail("only PNG, WebP, SVG, PDF and STL files are allowed");
}
