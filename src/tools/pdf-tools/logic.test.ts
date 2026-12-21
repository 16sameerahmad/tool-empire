import { describe, it, expect } from "vitest";
import { formatBytes, moveItem } from "./logic";

describe("pdf-tools formatBytes", () => {
  it("formats bytes", () => {
    expect(formatBytes(500)).toBe("500 B");
  });

  it("formats kilobytes", () => {
    expect(formatBytes(2048)).toBe("2.0 KB");
  });

  it("formats megabytes", () => {
    expect(formatBytes(5 * 1024 * 1024)).toBe("5.00 MB");
  });

  it("moveItem swaps neighbours and never mutates", () => {
    const list = ["a", "b", "c"];
    expect(moveItem(list, 1, -1)).toEqual(["b", "a", "c"]);
    expect(moveItem(list, 1, 1)).toEqual(["a", "c", "b"]);
    expect(list).toEqual(["a", "b", "c"]);
  });

  it("moveItem at the edges returns an unchanged copy", () => {
    const list = ["a", "b", "c"];
    expect(moveItem(list, 0, -1)).toEqual(list);
    expect(moveItem(list, 2, 1)).toEqual(list);
    expect(moveItem(list, 0, -1)).not.toBe(list);
  });

  it("exports rotatePdf and imagesToPdf functions", async () => {
    const { rotatePdf, imagesToPdf, pdfToImages } = await import("./logic");
    expect(typeof rotatePdf).toBe("function");
    expect(typeof imagesToPdf).toBe("function");
    expect(typeof pdfToImages).toBe("function");
  });
});
