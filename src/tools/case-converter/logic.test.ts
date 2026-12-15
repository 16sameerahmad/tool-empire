import { describe, it, expect } from "vitest";
import {
  toCamelCase,
  toPascalCase,
  toSnakeCase,
  toKebabCase,
  toTitleCase,
  toConstantCase,
} from "./logic";

describe("Case Converter Logic", () => {
  const sample = "hello world_test-example";

  it("converts strings correctly to camelCase and PascalCase", () => {
    expect(toCamelCase(sample)).toBe("helloWorldTestExample");
    expect(toPascalCase(sample)).toBe("HelloWorldTestExample");
  });

  it("preserves acronyms only when the option is on", () => {
    expect(toPascalCase("HTML parser", { preserveAcronyms: true })).toBe("HTMLParser");
    expect(toCamelCase("parse HTML response", { preserveAcronyms: true })).toBe("parseHTMLResponse");
    // First camelCase word stays lowercase per convention.
    expect(toCamelCase("HTML parser", { preserveAcronyms: true })).toBe("htmlParser");
    // Off / omitted = byte-identical to the default behaviour.
    expect(toPascalCase("HTML parser")).toBe("HtmlParser");
    expect(toCamelCase("parse HTML response", { preserveAcronyms: false })).toBe("parseHtmlResponse");
    expect(toCamelCase("parse HTML response", {})).toBe("parseHtmlResponse");
  });

  it("converts strings correctly to snake_case and kebab-case", () => {
    expect(toSnakeCase(sample)).toBe("hello_world_test_example");
    expect(toKebabCase(sample)).toBe("hello-world-test-example");
  });

  it("converts strings correctly to title case and CONSTANT_CASE", () => {
    expect(toTitleCase("the quick brown fox")).toBe("The Quick Brown Fox");
    expect(toConstantCase(sample)).toBe("HELLO_WORLD_TEST_EXAMPLE");
  });
});
