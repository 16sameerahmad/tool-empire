import { describe, it, expect } from "vitest";
import { jsonToCsv } from "./logic";

const SAMPLE = `[
  {"name": "Asha", "city": "Delhi", "age": 28},
  {"name": "Rohan", "city": "Mumbai", "age": 31}
]`;

describe("JSON to CSV Logic", () => {
  it("converts an array of objects with first-seen header order", () => {
    const r = jsonToCsv(SAMPLE);
    expect(r.valid).toBe(true);
    expect(r.columns).toEqual(["name", "city", "age"]);
    expect(r.rows).toBe(2);
    expect(r.csv).toBe("name,city,age\nAsha,Delhi,28\nRohan,Mumbai,31");
  });

  it("wraps a single object in an array", () => {
    const r = jsonToCsv('{"name": "Asha", "age": 28}');
    expect(r.valid).toBe(true);
    expect(r.csv).toBe("name,age\nAsha,28");
  });

  it("fills missing keys with empty cells", () => {
    const r = jsonToCsv('[{"a": 1, "b": 2}, {"a": 3}]');
    expect(r.valid).toBe(true);
    expect(r.csv).toBe("a,b\n1,2\n3,");
  });

  it("quotes fields with commas, quotes, or newlines (RFC 4180)", () => {
    const r = jsonToCsv('[{"name": "Asha, Dr.", "note": "says \\"hi\\""}]');
    expect(r.valid).toBe(true);
    expect(r.csv).toBe('name,note\n"Asha, Dr.","says ""hi"""');
  });

  it("stringifies nested objects and arrays into one cell", () => {
    const r = jsonToCsv('[{"id": 1, "tags": ["x", "y"], "meta": {"a": 1}}]');
    expect(r.valid).toBe(true);
    // The nested JSON contains commas, so the cell is quoted.
    expect(r.csv).toBe('id,tags,meta\n1,"[""x"",""y""]","{""a"":1}"');
  });


  it("flattens nested objects into dotted columns when flatten is on", () => {
    const r = jsonToCsv('[{"a":{"b":1},"c":2},{"a":{"b":3,"d":4}}]', {
      delimiter: ",",
      includeHeader: true,
      flatten: true,
    });
    expect(r.valid).toBe(true);
    expect(r.columns).toEqual(["a.b", "c", "a.d"]);
    expect(r.csv).toBe("a.b,c,a.d\n1,2,\n3,,4");
  });

  it("flatten off keeps nested JSON cells; arrays stay JSON cells when flattening", () => {
    const input = '[{"id":1,"tags":["x","y"],"meta":{"a":1}}]';
    const off = jsonToCsv(input, { delimiter: ",", includeHeader: true, flatten: false });
    expect(off.csv).toBe('id,tags,meta\n1,"[""x"",""y""]","{""a"":1}"');
    const on = jsonToCsv(input, { delimiter: ",", includeHeader: true, flatten: true });
    expect(on.columns).toEqual(["id", "tags", "meta.a"]);
    expect(on.csv).toBe('id,tags,meta.a\n1,"[""x"",""y""]",1');
  });

  it("supports semicolon delimiter and header toggle", () => {
    const semi = jsonToCsv(SAMPLE, { delimiter: ";", includeHeader: true });
    expect(semi.csv).toBe("name;city;age\nAsha;Delhi;28\nRohan;Mumbai;31");
    const noHeader = jsonToCsv(SAMPLE, { delimiter: ",", includeHeader: false });
    expect(noHeader.csv).toBe("Asha,Delhi,28\nRohan,Mumbai,31");
    expect(noHeader.columns).toEqual(["name", "city", "age"]);
  });

  it("converts a plain-value array into a single value column", () => {
    const r = jsonToCsv('["Delhi", "Mumbai", 42, true]');
    expect(r.valid).toBe(true);
    expect(r.columns).toEqual(["value"]);
    expect(r.csv).toBe("value\nDelhi\nMumbai\n42\ntrue");
  });

  it("rejects invalid JSON, empty input, and empty arrays", () => {
    expect(jsonToCsv("").valid).toBe(false);
    expect(jsonToCsv("   ").valid).toBe(false);
    expect(jsonToCsv("{not json").valid).toBe(false);
    expect(jsonToCsv("[]").valid).toBe(false);
    expect(jsonToCsv("[]").error).toMatch(/empty/i);
  });

  it("rejects mixed object and primitive rows", () => {
    expect(jsonToCsv('[{"a": 1}, 2]').valid).toBe(false);
  });
});

import { csvToJson } from "./logic";

describe("CSV to JSON Logic", () => {
  it("parses quoted fields with commas and doubled quotes", () => {
    const r = csvToJson('name,note\n"Asha, Dr.","says ""hi"""');
    expect(r.valid).toBe(true);
    expect(JSON.parse(r.json ?? "[]")).toEqual([{ name: "Asha, Dr.", note: 'says "hi"' }]);
    expect(r.rows).toBe(1);
    expect(r.columns).toEqual(["name", "note"]);
  });

  it("handles CRLF rows, embedded newlines, and string values", () => {
    const r = csvToJson('name,age,note\r\nAsha,28,"line one\nline two"\r\nRohan,31,ok\r\n');
    expect(r.valid).toBe(true);
    expect(JSON.parse(r.json ?? "[]")).toEqual([
      { name: "Asha", age: "28", note: "line one\nline two" },
      { name: "Rohan", age: "31", note: "ok" },
    ]);
  });

  it("header-only input gives an empty array; missing cells become empty strings", () => {
    expect(csvToJson("name,age").json).toBe("[]");
    const r = csvToJson("a,b,c\n1,2");
    expect(JSON.parse(r.json ?? "[]")).toEqual([{ a: "1", b: "2", c: "" }]);
  });

  it("errors on extra cells naming the row, empty input, and unterminated quotes", () => {
    const extra = csvToJson("a,b\n1,2,3");
    expect(extra.valid).toBe(false);
    expect(extra.error).toMatch(/Row 2/);
    expect(csvToJson("").valid).toBe(false);
    expect(csvToJson('a,b\n"oops,2').valid).toBe(false);
  });

  it("supports semicolon delimiter", () => {
    const r = csvToJson("name;city\nAsha;Delhi", { delimiter: ";" });
    expect(JSON.parse(r.json ?? "[]")).toEqual([{ name: "Asha", city: "Delhi" }]);
  });
});
