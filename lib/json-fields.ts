// Small readers for JSON that every visitor's browser fetches (the start page's day, the kanji of the
// day). Zod would add ~33 KB (brotli) to those pages; these keep only the fields asked for and
// throw on a wrong one.

type Fields = Record<string, unknown>;

export function invalidField(): never {
  throw new TypeError("Unexpected data from the server");
}

export function readFields(value: unknown): Fields {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Fields)
    : invalidField();
}

export function readText(value: unknown): string {
  return typeof value === "string" ? value : invalidField();
}

export function readFlag(value: unknown): boolean {
  return typeof value === "boolean" ? value : invalidField();
}

export function readCount(value: unknown): number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
    ? value
    : invalidField();
}

export function readList<T>(value: unknown, read: (item: unknown) => T): T[] {
  return Array.isArray(value) ? value.map(read) : invalidField();
}

export function readNullable<T>(value: unknown, read: (item: unknown) => T): T | null {
  return value === null ? null : read(value);
}

/** One of a fixed set of words, such as a state or a level. */
export function readOneOf<T extends string>(value: unknown, options: readonly T[]): T {
  return options.find((option) => option === value) ?? invalidField();
}
