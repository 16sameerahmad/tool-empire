/**
 * JSON Formatter, Minifier, and Validator logic.
 *
 * ponytail: Native JSON.parse & JSON.stringify.
 * Upgrade path: schema validation via Ajv.
 */

export interface JsonProcessResult {
  valid: boolean;
  formatted?: string;
  minified?: string;
  error?: string;
  line?: number;
  charCount?: number;
  byteSize?: number;
}

export interface JsonProcessOptions {
  sortKeys?: boolean;
}

// Recursively sort object keys alphabetically. Arrays keep element order
// (objects inside them are sorted too). Note: integer-like keys still order
// numerically first — that is JS engine behaviour, not this function.
function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([k, v]) => [k, sortKeysDeep(v)])
    );
  }
  return value;
}

export function processJson(
  input: string,
  // JSON.stringify natively accepts a string spacer, so "\t" gives tab indent.
  indent: number | "\t" = 2,
  options: JsonProcessOptions = {}
): JsonProcessResult {
  if (!input.trim()) {
    return { valid: false, error: "Empty input" };
  }

  try {
    const parsedRaw = JSON.parse(input);
    const parsed = options.sortKeys ? sortKeysDeep(parsedRaw) : parsedRaw;
    const formatted = JSON.stringify(parsed, null, indent);
    const minified = JSON.stringify(parsed);
    const byteSize = new TextEncoder().encode(formatted).length;

    return {
      valid: true,
      formatted,
      minified,
      charCount: formatted.length,
      byteSize,
    };
  } catch (err) {
    const message = (err as Error).message;
    // Attempt line extraction from message (e.g., "at position X" or "at line X")
    let line: number | undefined;
    const match = message.match(/line (\d+)/i) || message.match(/position (\d+)/i);
    if (match) {
      line = parseInt(match[1], 10);
    }

    return {
      valid: false,
      error: message,
      line,
    };
  }
}
