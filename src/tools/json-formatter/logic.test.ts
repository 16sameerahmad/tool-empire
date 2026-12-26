import { describe, it, expect } from "vitest";
import { processJson, findDuplicateKeys } from "./logic";

describe("JSON Formatter logic", () => {
  it("formats valid JSON with indentation", () => {
    const raw = '{"name":"tulyro","tools":3}';
    const res = processJson(raw, 2);
    expect(res.valid).toBe(true);
    expect(res.formatted).toContain('  "name": "tulyro"');
    expect(res.minified).toBe(raw);
  });

  it("identifies invalid JSON and returns error", () => {
    const broken = '{"name": "tulyro",}';
    const res = processJson(broken);
    expect(res.valid).toBe(false);
    expect(res.error).toBeDefined();
  });

  it("sorts keys recursively when sortKeys is on, arrays keep order", () => {
    const res = processJson('{"b":1,"a":{"d":4,"c":3}}', 2, { sortKeys: true });
    expect(res.valid).toBe(true);
    expect(res.minified).toBe('{"a":{"c":3,"d":4},"b":1}');
    const arr = processJson('[{"b":1,"a":2},3]', 2, { sortKeys: true });
    expect(arr.minified).toBe('[{"a":2,"b":1},3]');
  });

  it("preserves key order byte-identically when sortKeys is off", () => {
    const raw = '{"b":1,"a":{"d":4,"c":3}}';
    expect(processJson(raw, 2).minified).toBe(raw);
    expect(processJson(raw, 2, { sortKeys: false }).minified).toBe(raw);
    expect(processJson(raw, 2).formatted).toBe(processJson(raw, 2, {}).formatted);
  });

  it("indents with tabs when indent is a tab character", () => {
    const res = processJson('{"a":{"b":1}}', "\t");
    expect(res.valid).toBe(true);
    expect(res.formatted).toContain('\n\t"a"');
    expect(res.formatted).toContain('\n\t\t"b": 1');
    // Numeric indent stays byte-identical to before.
    expect(processJson('{"a":{"b":1}}', 2).formatted).toBe(
      '{\n  "a": {\n    "b": 1\n  }\n}'
    );
  });

  it("warns on duplicate keys, nested included, siblings not flagged", () => {
    expect(findDuplicateKeys('{"a":1,"a":2}')).toEqual(["a"]);
    expect(findDuplicateKeys('{"a":{"b":1,"b":2},"c":3}')).toEqual(["b"]);
    expect(findDuplicateKeys('[{"a":1},{"a":2}]')).toEqual([]);
    expect(findDuplicateKeys('{"a":1,"b":{"a":2}}')).toEqual([]);
    expect(findDuplicateKeys('{"a":1,"b":2}')).toEqual([]);
    expect(processJson('{"a":1,"a":2}').duplicateKeys).toEqual(["a"]);
    expect(processJson('{"a":1,"a":2}').minified).toBe('{"a":2}');
  });

  it("does not false-positive on escaped quotes or key-like strings", () => {
    expect(findDuplicateKeys('{"a":"x\\",\\"a\\":1","b":2}')).toEqual([]);
    expect(findDuplicateKeys('{"a":"{\\"a\\":1,\\"a\\":2}"}')).toEqual([]);
  });

  it("handles empty input", () => {
    const res = processJson("");
    expect(res.valid).toBe(false);
  });
});
