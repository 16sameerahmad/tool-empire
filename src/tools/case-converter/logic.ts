export interface CaseOptions {
  preserveAcronyms?: boolean;
}

function isAcronym(word: string): boolean {
  return /^[A-Z]{2,}$/.test(word);
}

export function toCamelCase(str: string, options?: CaseOptions): string {
  const words = str
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
    .trim()
    .split(/\s+/);
  if (!words.length || words[0] === "") return "";
  return words
    .map((w, i) => {
      if (i === 0) return w.toLowerCase();
      if (options?.preserveAcronyms && isAcronym(w)) return w;
      return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
    })
    .join("");
}

export function toPascalCase(str: string, options?: CaseOptions): string {
  const words = str
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
    .trim()
    .split(/\s+/);
  if (!words.length || words[0] === "") return "";
  return words
    .map((w) =>
      options?.preserveAcronyms && isAcronym(w)
        ? w
        : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(),
    )
    .join("");
}

export function toSnakeCase(str: string): string {
  return str
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase())
    .join("_");
}

export function toKebabCase(str: string): string {
  return str
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase())
    .join("-");
}

export function toTitleCase(str: string): string {
  return str
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function toConstantCase(str: string): string {
  return toSnakeCase(str).toUpperCase();
}
