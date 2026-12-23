import { describe, it, expect } from "vitest";
import { countMarkdownWords, renderMarkdown, replaceAll } from "./logic";

describe("Markdown Editor Logic", () => {
  it("renders headings, bold, italic, and lists", () => {
    const md = "# Title\n\n**bold** and *italic*\n\n- item 1\n- item 2";
    const html = renderMarkdown(md);
    expect(html).toContain("<h1");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<em>italic</em>");
    expect(html).toContain("<li");
  });

  it("escapes malicious scripts and html tags", () => {
    const md = '<script>alert("xss")</script>';
    const html = renderMarkdown(md);
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("renders safe links and code blocks", () => {
    const md = "```ts\nconst x = 1;\n```\n\n[Google](https://google.com)";
    const html = renderMarkdown(md);
    expect(html).toContain("<pre");
    expect(html).toContain('href="https://google.com"');
  });

  it("counts plain prose words, characters, and reading time", () => {
    expect(countMarkdownWords("Hello brave new world")).toEqual({ words: 4, characters: 21, readingMinutes: 1 });
    expect(countMarkdownWords("# Title\n\n- one item\n> quoted words here")).toMatchObject({ words: 6 });
  });

  it("excludes fenced and inline code, counts link text not its URL", () => {
    const md = "Read [the guide](https://example.com/some/long/path) now\n\n```ts\nconst hidden = words here;\n```\n\nUse `inline code` sparingly";
    expect(countMarkdownWords(md).words).toBe(6);
  });

  it("replaces all matches and reports the count", () => {
    expect(replaceAll("cat cat cat", "cat", "dog")).toEqual({ text: "dog dog dog", count: 3 });
    expect(replaceAll("nothing here", "cat", "dog")).toEqual({ text: "nothing here", count: 0 });
  });

  it("is case-insensitive by default, exact when caseSensitive", () => {
    expect(replaceAll("Cat cat CAT", "cat", "dog")).toEqual({ text: "dog dog dog", count: 3 });
    expect(replaceAll("Cat cat CAT", "cat", "dog", { caseSensitive: true })).toEqual({ text: "Cat dog CAT", count: 1 });
  });

  it("matches regex metacharacters literally and empty find is a no-op", () => {
    expect(replaceAll("a.b a*b axb", ".", "!")).toEqual({ text: "a!b a*b axb", count: 1 });
    expect(replaceAll("2*3 and 2x3", "*", "x")).toEqual({ text: "2x3 and 2x3", count: 1 });
    expect(replaceAll("unchanged", "", "x")).toEqual({ text: "unchanged", count: 0 });
  });

  it("empty or code-only input counts zero", () => {
    expect(countMarkdownWords("")).toEqual({ words: 0, characters: 0, readingMinutes: 0 });
    expect(countMarkdownWords("```\nonly code here\n```")).toEqual({ words: 0, characters: 0, readingMinutes: 0 });
  });
});
