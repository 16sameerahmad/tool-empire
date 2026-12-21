import { describe, it, expect, vi, afterEach } from "vitest";
import { parsePageRanges, selectRenderPages, selectRotatePages } from "./logic";
import type { HeicToFn } from "./logic";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("convertHeic timeout guard", () => {
  it("rejects instead of hanging forever when the decoder never settles", async () => {
    const { convertHeic } = await import("./logic");
    // heic2any 0.0.4's promise never settles on some real HEIC files (29 Nov 2026);
    // the timeout guard is kept for the heic-to engine for the same failure mode.
    vi.stubGlobal("window", {});
    const hangingEngine: HeicToFn = () => new Promise<Blob>(() => {});
    await expect(
      convertHeic(new Blob(["fake-heic"]), { timeoutMs: 50 }, async () => hangingEngine)
    ).rejects.toThrow(/timed out after 0 seconds|timed out after 1 second/);
  });

  it("returns the blob the engine resolves with", async () => {
    const { convertHeic } = await import("./logic");
    vi.stubGlobal("window", {});
    const only = new Blob(["jpeg-only"]);
    const engine: HeicToFn = async () => only;
    await expect(
      convertHeic(new Blob(["fake-heic"]), {}, async () => engine)
    ).resolves.toBe(only);
  });

  it("passes format, type and quality through to the engine", async () => {
    const { convertHeic } = await import("./logic");
    vi.stubGlobal("window", {});
    let seen: { blob: Blob; type: string; quality?: number } | undefined;
    const engine: HeicToFn = async (args) => {
      seen = args;
      return new Blob(["jpeg"]);
    };
    await convertHeic(new Blob(["fake-heic"]), { format: "jpeg", quality: 0.5 }, async () => engine);
    expect(seen?.type).toBe("image/jpeg");
    expect(seen?.quality).toBe(0.5);
    await convertHeic(new Blob(["fake-heic"]), { format: "png" }, async () => engine);
    expect(seen?.type).toBe("image/png");
    expect(seen?.quality).toBeUndefined();
  });

  it("surfaces an engine load failure instead of hanging", async () => {
    const { convertHeic } = await import("./logic");
    vi.stubGlobal("window", {});
    const failingLoader = async (): Promise<HeicToFn> => {
      throw new Error("Failed to load HEIC converter engine");
    };
    await expect(convertHeic(new Blob(["fake-heic"]), {}, failingLoader)).rejects.toThrow(
      /Failed to load HEIC converter engine/
    );
  });
});

describe("selectRotatePages", () => {
  it("blank means all pages (undefined)", () => {
    expect(selectRotatePages("", 5)).toBeUndefined();
    expect(selectRotatePages("   ", 5)).toBeUndefined();
  });

  it("dedupes typed pages and ranges", () => {
    expect(selectRotatePages("3, 1-2, 3", 5)).toEqual([3, 1, 2]);
    expect(selectRotatePages("2, 2", 5)).toEqual([2]);
  });

  it("returns [] when nothing typed is a valid page", () => {
    expect(selectRotatePages("99", 5)).toEqual([]);
    expect(selectRotatePages("abc", 5)).toEqual([]);
  });
});

describe("selectRenderPages", () => {
  it("blank means all pages (undefined)", () => {
    expect(selectRenderPages("", 5)).toBeUndefined();
    expect(selectRenderPages("   ", 5)).toBeUndefined();
  });

  it("dedupes typed pages, keeps typed order, clamps ranges", () => {
    expect(selectRenderPages("3, 1-2, 3", 5)).toEqual([3, 1, 2]);
    expect(selectRenderPages("1, 3-9", 5)).toEqual([1, 3, 4, 5]);
  });

  it("returns [] when nothing typed is a valid page", () => {
    expect(selectRenderPages("99", 5)).toEqual([]);
    expect(selectRenderPages("abc", 5)).toEqual([]);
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

  it("preserves typed order and duplicates", () => {
    expect(parsePageRanges("4, 2-3, 1, 2", 5)).toEqual([4, 2, 3, 1, 2]);
    expect(parsePageRanges("5, 2", 5)).toEqual([5, 2]);
    expect(parsePageRanges("5, 2-3, 5", 5)).toEqual([5, 2, 3, 5]);
    expect(parsePageRanges("3, 3", 5)).toEqual([3, 3]);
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
