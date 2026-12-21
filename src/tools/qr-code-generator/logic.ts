/**
 * QR Code configuration and format helpers.
 */

export interface QrOptions {
  text: string;
  size: number;
  fgColor: string;
  bgColor: string;
  errorCorrection: "L" | "M" | "Q" | "H";
}

export function validateQrText(text: string): { valid: boolean; error?: string } {
  if (!text || !text.trim()) {
    return { valid: false, error: "Text or URL cannot be empty." };
  }
  if (text.length > 2000) {
    return { valid: false, error: "Text exceeds 2000 characters limit." };
  }
  return { valid: true };
}

export function sanitizeHexColor(hex: string, fallback: string): string {
  const match = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hex);
  return match ? hex : fallback;
}

export type WifiSecurity = "WPA" | "WEP" | "nopass";

function escapeWifiField(value: string): string {
  return value.replace(/([\\;,:"])/g, "\\$1");
}

/** Standard WIFI: payload phones recognise for tap-to-join. */
export function wifiPayload({ ssid, password, security }: { ssid: string; password?: string; security: WifiSecurity }): string {
  const base = `WIFI:T:${security};S:${escapeWifiField(ssid)};`;
  if (security === "nopass" || !password) return `${base};`;
  return `${base}P:${escapeWifiField(password)};;`;
}

function escapeVCardField(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/([,;])/g, "\\$1");
}

/** Minimal vCard 3.0 block phones recognise for save-to-contacts. Name required; rest optional. */
export function vCardPayload({ name, phone, email, org }: { name: string; phone?: string; email?: string; org?: string }): string {
  const lines = ["BEGIN:VCARD", "VERSION:3.0", `FN:${escapeVCardField(name.trim())}`];
  if (phone?.trim()) lines.push(`TEL:${escapeVCardField(phone.trim())}`);
  if (email?.trim()) lines.push(`EMAIL:${escapeVCardField(email.trim())}`);
  if (org?.trim()) lines.push(`ORG:${escapeVCardField(org.trim())}`);
  lines.push("END:VCARD");
  return lines.join("\n");
}

/** Centred logo geometry: logo capped at 20% of QR width on a slightly larger backing. */
export function qrLogoBox(qrSize: number): {
  logo: { x: number; y: number; size: number };
  backing: { x: number; y: number; size: number; radius: number };
} {
  const logoSize = Math.round(qrSize * 0.2);
  const padding = Math.round(qrSize * 0.02);
  const backingSize = logoSize + padding * 2;
  const logoOffset = (qrSize - logoSize) / 2;
  const backingOffset = (qrSize - backingSize) / 2;
  return {
    logo: { x: logoOffset, y: logoOffset, size: logoSize },
    backing: { x: backingOffset, y: backingOffset, size: backingSize, radius: Math.round(backingSize * 0.15) },
  };
}
