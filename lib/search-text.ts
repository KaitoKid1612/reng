/**
 * Text as a search box compares it: no accents, no case, and full-width or half-width forms alike,
 * so "bai 3" finds "Bài 3" and "ナ" finds its half-width form.
 */
export function normalizeSearch(value: string) {
  return value
    .normalize("NFKC")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase();
}

/** True when every word of the query is somewhere in the text, in any order. */
export function matchesSearch(text: string, query: string) {
  const haystack = normalizeSearch(text);
  return normalizeSearch(query)
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}
