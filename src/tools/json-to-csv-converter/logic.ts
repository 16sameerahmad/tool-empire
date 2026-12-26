/**
 * JSON to CSV conversion logic (RFC 4180).
 *
 * Accepts a JSON array of objects, or a single object (wrapped in an array).
 * Headers are the union of object keys in first-seen order. Nested objects
 * and arrays are JSON-stringified into a single cell by default; with
 * `flatten: true`, nested plain objects expand into dotted-path columns
 * (address.city) while arrays stay JSON-text cells. Fields containing the
 * delimiter, a quote, or a line break are wrapped in double quotes and inner
 * quotes are doubled — the RFC 4180 rule Excel and Google Sheets expect.
 */

export type CsvDelimiter = "," | ";" | "\t";

export interface JsonToCsvOptions {
  delimiter: CsvDelimiter;
  includeHeader: boolean;
  flatten?: boolean;
}

export interface JsonToCsvResult {
  valid: boolean;
  csv?: string;
  rows?: number;
  columns?: string[];
  error?: string;
}

const DEFAULT_OPTIONS: JsonToCsvOptions = { delimiter: ",", includeHeader: true };

function formatCell(value: unknown, delimiter: string): string {
  let text: string;
  if (value === null || value === undefined) {
    text = "";
  } else if (typeof value === "object") {
    text = JSON.stringify(value);
  } else {
    text = String(value);
  }
  const needsQuotes =
    text.includes(delimiter) ||
    text.includes('"') ||
    text.includes("\n") ||
    text.includes("\r");
  if (!needsQuotes) return text;
  return `"${text.replace(/"/g, '""')}"`;
}

function flattenRow(
  row: Record<string, unknown>,
  prefix: string,
  out: Map<string, unknown>
): void {
  for (const [key, value] of Object.entries(row)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      Object.keys(value).length > 0
    ) {
      flattenRow(value as Record<string, unknown>, path, out);
    } else {
      out.set(path, value);
    }
  }
}

export function jsonToCsv(input: string, options: JsonToCsvOptions = DEFAULT_OPTIONS): JsonToCsvResult {
  if (!input.trim()) {
    return { valid: false, error: "Paste some JSON first." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch (err) {
    return { valid: false, error: `Invalid JSON: ${(err as Error).message}` };
  }

  const rows = Array.isArray(parsed) ? parsed : [parsed];
  if (rows.length === 0) {
    return { valid: false, error: "The JSON array is empty — nothing to convert." };
  }

  const { delimiter, includeHeader, flatten } = options;
  let columns: string[];
  let records: unknown[][];

  if (rows.every((row) => row !== null && typeof row === "object" && !Array.isArray(row))) {
    if (flatten) {
      const flatRows = (rows as Record<string, unknown>[]).map((row) => {
        const out = new Map<string, unknown>();
        flattenRow(row, "", out);
        return out;
      });
      const seen = new Set<string>();
      columns = [];
      for (const flat of flatRows) {
        for (const key of flat.keys()) {
          if (!seen.has(key)) {
            seen.add(key);
            columns.push(key);
          }
        }
      }
      records = flatRows.map((flat) => columns.map((col) => flat.get(col)));
    } else {
      const seen = new Set<string>();
      columns = [];
      for (const row of rows as Record<string, unknown>[]) {
        for (const key of Object.keys(row)) {
          if (!seen.has(key)) {
            seen.add(key);
            columns.push(key);
          }
        }
      }
      records = (rows as Record<string, unknown>[]).map((row) => columns.map((col) => row[col]));
    }
  } else if (rows.every((row) => row === null || typeof row !== "object")) {
    columns = ["value"];
    records = rows.map((row) => [row]);
  } else {
    return {
      valid: false,
      error: "Mixed input: use an array of objects, or an array of plain values — not both.",
    };
  }

  const lines: string[] = [];
  if (includeHeader) lines.push(columns.map((col) => formatCell(col, delimiter)).join(delimiter));
  for (const record of records) {
    lines.push(record.map((cell) => formatCell(cell, delimiter)).join(delimiter));
  }

  return {
    valid: true,
    csv: lines.join("\n"),
    rows: records.length,
    columns,
  };
}

export interface CsvToJsonOptions {
  delimiter: CsvDelimiter;
}

export interface CsvToJsonResult {
  valid: boolean;
  json?: string;
  rows?: number;
  columns?: string[];
  error?: string;
}

/**
 * Reverse direction: parse CSV (RFC 4180) into a pretty JSON array of
 * objects. First row is the header row. Quoted fields may contain the
 * delimiter, doubled quotes, and embedded newlines; rows may end in CRLF
 * or LF. CSV carries no types, so every value stays a string. Missing
 * cells become ""; a row with extra cells is an error naming the row.
 */
export function csvToJson(
  input: string,
  options: CsvToJsonOptions = { delimiter: "," }
): CsvToJsonResult {
  if (!input.trim()) {
    return { valid: false, error: "Paste some CSV first." };
  }
  const { delimiter } = options;

  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  let fieldStarted = false;

  const endField = () => {
    row.push(field);
    field = "";
    fieldStarted = false;
  };
  const endRow = () => {
    endField();
    rows.push(row);
    row = [];
  };

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"' && !fieldStarted) {
      inQuotes = true;
      fieldStarted = true;
    } else if (ch === delimiter) {
      endField();
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && input[i + 1] === "\n") i++;
      endRow();
    } else {
      field += ch;
      fieldStarted = true;
    }
  }
  if (inQuotes) {
    return { valid: false, error: "Unterminated quoted field — check for a missing closing quote." };
  }
  if (fieldStarted || field !== "" || row.length > 0) endRow();

  const dataRows = rows.filter((r) => !(r.length === 1 && r[0] === ""));
  if (dataRows.length === 0) {
    return { valid: false, error: "Paste some CSV first." };
  }

  const columns = dataRows[0];
  const records: Record<string, string>[] = [];
  for (let r = 1; r < dataRows.length; r++) {
    const cells = dataRows[r];
    if (cells.length > columns.length) {
      return {
        valid: false,
        error: `Row ${r + 1} has ${cells.length} cells but the header row has ${columns.length} — extra cells cannot be mapped to a column.`,
      };
    }
    const record: Record<string, string> = {};
    columns.forEach((col, c) => {
      record[col] = cells[c] ?? "";
    });
    records.push(record);
  }

  return {
    valid: true,
    json: JSON.stringify(records, null, 2),
    rows: records.length,
    columns,
  };
}
