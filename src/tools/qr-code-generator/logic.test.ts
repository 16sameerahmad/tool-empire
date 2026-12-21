import { describe, it, expect } from "vitest";
import { validateQrText, sanitizeHexColor, wifiPayload, vCardPayload, qrLogoBox } from "./logic";

describe("qr-code-generator logic", () => {
  it("rejects empty text", () => {
    expect(validateQrText("").valid).toBe(false);
    expect(validateQrText("   ").valid).toBe(false);
  });

  it("accepts valid URL", () => {
    expect(validateQrText("https://tulyro.online").valid).toBe(true);
  });

  it("rejects excessively long strings", () => {
    const long = "a".repeat(2001);
    expect(validateQrText(long).valid).toBe(false);
  });

  it("sanitizes hex colors", () => {
    expect(sanitizeHexColor("#ff0000", "#000000")).toBe("#ff0000");
    expect(sanitizeHexColor("#fff", "#000000")).toBe("#fff");
    expect(sanitizeHexColor("invalid", "#000000")).toBe("#000000");
  });

  it("builds a WPA WiFi payload", () => {
    expect(wifiPayload({ ssid: "HomeNet", password: "secret123", security: "WPA" })).toBe("WIFI:T:WPA;S:HomeNet;P:secret123;;");
  });

  it("escapes separators in SSID and password", () => {
    expect(wifiPayload({ ssid: "My;Net:5G", password: 'p;a:ss,word"', security: "WPA" })).toBe('WIFI:T:WPA;S:My\\;Net\\:5G;P:p\\;a\\:ss\\,word\\";;');
  });

  it("omits the password field for open networks", () => {
    expect(wifiPayload({ ssid: "CafeGuest", security: "nopass" })).toBe("WIFI:T:nopass;S:CafeGuest;;");
  });

  it("builds a full vCard block", () => {
    expect(vCardPayload({ name: "Sam Ahmad", phone: "+91 99999 99999", email: "sam@example.com", org: "Tulyro" }))
      .toBe("BEGIN:VCARD\nVERSION:3.0\nFN:Sam Ahmad\nTEL:+91 99999 99999\nEMAIL:sam@example.com\nORG:Tulyro\nEND:VCARD");
  });

  it("omits blank optional vCard fields", () => {
    expect(vCardPayload({ name: "Sam Ahmad", phone: "  ", email: "", org: undefined }))
      .toBe("BEGIN:VCARD\nVERSION:3.0\nFN:Sam Ahmad\nEND:VCARD");
  });

  it("escapes commas, semicolons, backslashes and newlines in vCard fields", () => {
    expect(vCardPayload({ name: "Doe, Jane; Dr.\\X\nLine2" }))
      .toBe("BEGIN:VCARD\nVERSION:3.0\nFN:Doe\\, Jane\\; Dr.\\\\X\\nLine2\nEND:VCARD");
  });

  it("centres the logo box at 20% of QR width (256px)", () => {
    expect(qrLogoBox(256)).toEqual({
      logo: { x: 102.5, y: 102.5, size: 51 },
      backing: { x: 97.5, y: 97.5, size: 61, radius: 9 },
    });
  });

  it("centres the logo box at 20% of QR width (1000px)", () => {
    expect(qrLogoBox(1000)).toEqual({
      logo: { x: 400, y: 400, size: 200 },
      backing: { x: 380, y: 380, size: 240, radius: 36 },
    });
  });
});
