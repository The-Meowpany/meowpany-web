const ALPHABET = "23456789ABCDEFGHJKMNPQRSTVWXYZ"; // 30, without look-alike characters
const hex = (buffer: ArrayBuffer) => [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, "0")).join("");
const bytes = (text: string) => new TextEncoder().encode(text);

export const sha256 = async (text: string) => hex(await crypto.subtle.digest("SHA-256", bytes(text)));

export async function hmac(key: string, text: string): Promise<string> {
  const imported = await crypto.subtle.importKey("raw", bytes(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", imported, bytes(text)));
}

/** A random code. Sixteen characters carry about 78 bits. */
export function randomCode(length: number): string {
  let code = "";
  while (code.length < length) {
    for (const byte of crypto.getRandomValues(new Uint8Array(length * 2))) {
      // Bytes past the last full multiple are dropped, so every character is equally likely.
      if (byte < 240 && code.length < length) code += ALPHABET[byte % ALPHABET.length];
    }
  }
  return code;
}

export const normalizeCode = (code: string) => code.toUpperCase().replace(/[\s-]/g, "");
