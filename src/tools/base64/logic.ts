function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== "undefined") return Buffer.from(bytes).toString("base64");
  let binary = "";
  // Chunked so large files do not blow the call stack via spread/apply.
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  if (typeof Buffer !== "undefined") return new Uint8Array(Buffer.from(value, "base64"));
  const binary = atob(value);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export function encodeB64(text: string, options?: { urlSafe?: boolean }): string {
  const encoded = bytesToBase64(new TextEncoder().encode(text));
  // RFC 4648 §5 URL-safe alphabet: "-" and "_" replace "+" and "/", padding omitted.
  return options?.urlSafe ? encoded.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : encoded;
}

export function decodeB64(text: string): string | { error: string } {
  // Accept both the standard and URL-safe (RFC 4648 §5) alphabets.
  const normalized = text.replace(/\s/g, "").replace(/-/g, "+").replace(/_/g, "/");
  if (!normalized) return "";
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized) || normalized.replace(/=/g, "").length % 4 === 1) return { error: "This is not valid Base64." };
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(base64ToBytes(padded));
  } catch {
    return { error: "The decoded data is not valid text (UTF-8)." };
  }
}

export function encodeBytesToBase64(bytes: Uint8Array, options?: { mimeType?: string; urlSafe?: boolean }): string {
  const encoded = bytesToBase64(bytes);
  const body = options?.urlSafe ? encoded.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") : encoded;
  return options?.mimeType ? `data:${options.mimeType};base64,${body}` : body;
}
