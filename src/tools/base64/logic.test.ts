import { describe, expect, it } from "vitest";
import { decodeB64, encodeB64, encodeBytesToBase64 } from "./logic";

describe("Base64", () => {
  it("encodes UTF-8 text", () => { expect(encodeB64("Hello")).toBe("SGVsbG8="); expect(encodeB64("héllo")).toBe("aMOpbGxv"); expect(encodeB64("😀")).toBe("8J+YgA=="); });
  it("decodes padding and whitespace variants", () => { expect(decodeB64("SGVsbG8=")).toBe("Hello"); expect(decodeB64("SGVs bG8")).toBe("Hello"); });
  it("encodes and decodes the URL-safe alphabet (RFC 4648 §5)", () => { expect(encodeB64("😀", { urlSafe: true })).toBe("8J-YgA"); expect(encodeB64("😀")).toBe("8J+YgA=="); expect(decodeB64("8J-YgA")).toBe("😀"); expect(encodeB64(">>>???")).toBe("Pj4+Pz8/"); expect(encodeB64(">>>???", { urlSafe: true })).toBe("Pj4-Pz8_"); expect(decodeB64("Pj4-Pz8_")).toBe(">>>???"); });
  it("encodes file bytes with padding and optional data-URL prefix", () => { expect(encodeBytesToBase64(new Uint8Array([]))).toBe(""); expect(encodeBytesToBase64(new Uint8Array([72]))).toBe("SA=="); expect(encodeBytesToBase64(new Uint8Array([72, 105]))).toBe("SGk="); expect(encodeBytesToBase64(new Uint8Array([72, 105, 33]))).toBe("SGkh"); expect(encodeBytesToBase64(new Uint8Array([137, 80, 78, 71]), { mimeType: "image/png" })).toBe("data:image/png;base64,iVBORw=="); });
  it("reports malformed and invalid UTF-8 data", () => { expect(decodeB64("SGVsbG8$")).toHaveProperty("error", "This is not valid Base64."); expect(decodeB64("A")).toHaveProperty("error", "This is not valid Base64."); expect(decodeB64("////")).toHaveProperty("error", "The decoded data is not valid text (UTF-8)."); });
});
