import { describe, it, expect, vi, afterEach } from "vitest";
import { parsePageRanges } from "./logic";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("convertHeic timeout guard", () => {
  it("rejects instead of hanging forever when the decoder never settles", async () => {
    const { convertHeic } = await import("./logic");
    // heic2any 0.0.4's promise never settles on some real HEIC files (29 Nov 2026).
    vi.stubGlobal("window", {
      heic2any: () => new Promise<Blob>(() => {}),
    });
    await expect(
      convertHeic(new Blob(["fake-heic"]), { timeoutMs: 50 })
    ).rejects.toThrow(/timed out after 0 seconds|timed out after 1 second/);
  });

  it("returns the first blob when the decoder resolves with an array", async () => {
    const { convertHeic } = await import("./logic");
    const first = new Blob(["jpeg-1"]);
    const second = new Blob(["jpeg-2"]);
    vi.stubGlobal("window", {
      heic2any: () => Promise.resolve([first, second]),
    });
    await expect(convertHeic(new Blob(["fake-heic"]))).resolves.toBe(first);
  });

  it("returns the blob directly when the decoder resolves with a single blob", async () => {
    const { convertHeic } = await import("./logic");
    const only = new Blob(["jpeg-only"]);
    vi.stubGlobal("window", {
      heic2any: () => Promise.resolve(only),
    });
    await expect(convertHeic(new Blob(["fake-heic"]))).resolves.toBe(only);
  });
});

describe("parsePageRanges", () => {
  it("returns all pages when range is empty", () => {
    expect(parsePageRanges("", 5)).toEqual([1, 2, 3, 4, 5]);
    expect(parsePageRanges("   ", 3)).toEqual([1, 2, 3]);
  });

  it("parses single pages", () => {
    expect(parsePageRanges("1, 3, 5", 5)).toEqual([1, 3, 5]);
  });

  it("parses ranges and individual pages", () => {
    expect(parsePageRanges("1-3, 5", 6)).toEqual([1, 2, 3, 5]);
  });

  it("deduplicates and sorts pages", () => {
    expect(parsePageRanges("4, 2-3, 1, 2", 5)).toEqual([1, 2, 3, 4]);
  });

  it("clamps to total pages", () => {
    expect(parsePageRanges("1-10", 4)).toEqual([1, 2, 3, 4]);
    expect(parsePageRanges("0, 5, 8", 4)).toEqual([]);
  });

  it("handles malformed strings gracefully", () => {
    expect(parsePageRanges("abc, 2-x, -5", 5)).toEqual([]);
    expect(parsePageRanges("2-4, foo", 5)).toEqual([2, 3, 4]);
  });

  it("exports convertHeic function", async () => {
    const { convertHeic } = await import("./logic");
    expect(typeof convertHeic).toBe("function");
  });
});
