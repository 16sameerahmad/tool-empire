export type ImageFormat = "jpeg" | "png" | "webp";

export interface ConvertOptions {
  format: ImageFormat;
  quality?: number; // 0.1 to 1.0 (default 0.92 for jpeg/webp)
  backgroundColor?: string; // Default "#ffffff" for transparency flattening to JPEG
}

export interface ConvertedImageResult {
  blob: Blob;
  width: number;
  height: number;
  originalSize: number;
  convertedSize: number;
  outputFormat: ImageFormat;
}

/**
 * Parse page range string (e.g. "1-3, 5, 8-10") into 1-based page numbers,
 * preserving typed order and duplicates: "5, 2-3, 5" -> [5, 2, 3, 5].
 * Empty input = all pages in document order. Out-of-range pages are
 * ignored and ranges are clamped to the document.
 */
export function parsePageRanges(rangeStr: string, totalPages: number): number[] {
  if (!rangeStr.trim()) {
    // If empty, return all pages
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: number[] = [];
  const parts = rangeStr.split(",").map((p) => p.trim()).filter(Boolean);

  for (const part of parts) {
    if (part.includes("-")) {
      const [startStr, endStr] = part.split("-").map((s) => s.trim());
      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);
      if (!isNaN(start) && !isNaN(end) && start <= end) {
        for (let i = Math.max(1, start); i <= Math.min(totalPages, end); i++) {
          pages.push(i);
        }
      }
    } else {
      const p = parseInt(part, 10);
      if (!isNaN(p) && p >= 1 && p <= totalPages) {
        pages.push(p);
      }
    }
  }

  return pages;
}

/**
 * Pages to rotate for the rotate-pdf panel: blank input = all pages
 * (undefined, rotatePdf's rotate-everything default); otherwise the typed
 * pages/ranges deduped (a page listed twice rotates once, not twice).
 * Returns [] when nothing typed is a valid page in the document.
 */
function selectPages(rangeStr: string, totalPages: number): number[] | undefined {
  if (!rangeStr.trim()) return undefined;
  return Array.from(new Set(parsePageRanges(rangeStr, totalPages)));
}

export function selectRotatePages(rangeStr: string, totalPages: number): number[] | undefined {
  return selectPages(rangeStr, totalPages);
}

/**
 * Pages to render for the pdf-to-image panel: blank = all pages
 * (undefined); otherwise typed pages/ranges deduped in typed order,
 * clamped to the document. [] when nothing typed is valid.
 */
export function selectRenderPages(rangeStr: string, totalPages: number): number[] | undefined {
  return selectPages(rangeStr, totalPages);
}

/**
 * Convert an image file or DataURL to another format (PNG, JPEG, WebP) using Canvas.
 */
export async function convertImage(
  source: File | Blob | HTMLImageElement | string,
  options: ConvertOptions
): Promise<ConvertedImageResult> {
  const { format, quality = 0.92, backgroundColor = "#ffffff" } = options;

  let img: HTMLImageElement;
  let originalSize = 0;

  if (source instanceof HTMLImageElement) {
    img = source;
  } else {
    img = new Image();
    let url: string;
    if (typeof source === "string") {
      url = source;
    } else {
      originalSize = source.size;
      url = URL.createObjectURL(source);
    }

    await new Promise<void>((resolve, reject) => {
      img.onload = () => {
        if (typeof source !== "string") URL.revokeObjectURL(url);
        resolve();
      };
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = url;
    });
  }

  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not acquire canvas context");

  // If converting to JPEG, fill background with white first to avoid black transparency
  if (format === "jpeg") {
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.drawImage(img, 0, 0, width, height);

  const mimeType = format === "jpeg" ? "image/jpeg" : format === "png" ? "image/png" : "image/webp";

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error("Canvas conversion produced null blob"));
      },
      mimeType,
      format === "png" ? undefined : quality
    );
  });

  return {
    blob,
    width,
    height,
    originalSize,
    convertedSize: blob.size,
    outputFormat: format,
  };
}

/**
 * Race a promise against a timeout so a hung async step (stalled CDN fetch,
 * a decoder worker that never settles) rejects with a clear error instead of
 * hanging the caller forever. The timer is cleared as soon as either side
 * settles; a late rejection from the original promise is swallowed so it
 * never surfaces as an unhandled rejection.
 */
function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), ms);
  });
  // Mark the original promise handled so a late rejection is not unhandled.
  promise.catch(() => {});
  return Promise.race([promise, timeout]).finally(() => {
    if (timer !== undefined) clearTimeout(timer);
  });
}

/**
 * heic-to engine loader. heic-to 1.6.7 ships libheif 1.23.7 and is actively
 * maintained; it replaces heic2any 0.0.4 (abandoned Mar 2023), whose decode
 * promise never settles on some real HEIC files (reproduced 29 Nov 2026 with
 * the 718 KB libheif sample — button stuck on "Converting..." for 2m45s+).
 *
 * The CSP build (`dist/csp/heic-to.js`) is required: the default build uses
 * eval, which the site's Content-Security-Policy refuses (no 'unsafe-eval';
 * verified 1 Dec 2026 — the default build throws "Uncaught EvalError" under
 * the live CSP, the /csp build decodes the same sample in ~1.5 s). The /csp
 * build is a single self-contained ESM file (no separate .wasm fetch), loaded
 * by dynamic import from unpkg — script-src allows unpkg and unpkg serves
 * `Access-Control-Allow-Origin: *`, so the cross-origin module import works.
 * Verified 1 Dec 2026 in headless Chromium under the live CSP: the 718 KB
 * sample decodes to a valid 1280x854 JPEG (magic bytes + dimensions checked)
 * and PNG.
 */
export type HeicToFn = (args: {
  blob: Blob;
  type: "image/jpeg" | "image/png";
  quality?: number;
}) => Promise<Blob>;

const HEIC_TO_URL: string =
  "https://unpkg.com/heic-to@1.6.7/dist/csp/heic-to.js";

let cachedHeicTo: Promise<HeicToFn> | null = null;

/** Load the heic-to engine once; a failed load is not cached, so a retry re-fetches. */
function loadHeicTo(): Promise<HeicToFn> {
  if (!cachedHeicTo) {
    cachedHeicTo = (async () => {
      const mod = (await import(/* webpackIgnore: true */ HEIC_TO_URL)) as {
        heicTo?: unknown;
      };
      if (typeof mod.heicTo !== "function") {
        throw new Error("HEIC converter engine loaded but has no heicTo export");
      }
      return mod.heicTo as HeicToFn;
    })();
    cachedHeicTo.catch(() => {
      cachedHeicTo = null;
    });
  }
  return cachedHeicTo;
}

/**
 * Convert HEIC / HEIF file to JPEG or PNG directly in browser using heic-to.
 *
 * Timeout guard (29 Nov 2026, kept for the new engine): the old heic2any
 * decode promise never settled on some real HEIC files, so both the engine
 * load and the decode are raced against a timeout and the panel's
 * try/catch/finally can show an error and reset the button instead of
 * hanging forever. A timeout does NOT mean the file is invalid — it means
 * the decoder stalled; the user can retry or use a smaller file.
 *
 * `engineLoader` is a test seam (unit tests inject a fake engine);
 * production callers omit it.
 */
export async function convertHeic(
  file: File | Blob,
  options: { format?: "jpeg" | "png"; quality?: number; timeoutMs?: number } = {},
  engineLoader: () => Promise<HeicToFn> = loadHeicTo
): Promise<Blob> {
  const { format = "jpeg", quality = 0.9, timeoutMs = 60000 } = options;

  if (typeof window === "undefined") {
    throw new Error("HEIC conversion requires browser environment");
  }

  const heicTo = await withTimeout(
    engineLoader(),
    30000,
    "Failed to load HEIC converter engine (timed out after 30 seconds — check your connection and try again)"
  );

  const toType = format === "png" ? "image/png" : "image/jpeg";
  return withTimeout(
    heicTo({
      blob: file,
      type: toType,
      quality: format === "png" ? undefined : quality,
    }),
    timeoutMs,
    `HEIC conversion timed out after ${Math.round(timeoutMs / 1000)} seconds — the decoder stalled on this file. Please try again, or use a smaller file.`
  );
}
