import "server-only";

import strokesFile from "@/content/kanji/strokes.json";
import { parseKanjiStrokes } from "@/lib/kanji-vg-schema";

// The stroke file is half a megabyte, so it stays on the server: a page passes on the strokes of
// the few characters it shows.
const kanjiStrokes = parseKanjiStrokes(strokesFile);

export const KANJI_STROKE_SOURCE = kanjiStrokes.source;

/** The strokes of the given characters, in writing order; a character without them is left out. */
export function strokesOf(characters: readonly string[]) {
  const result: Record<string, string[]> = {};
  for (const character of characters) {
    const strokes = kanjiStrokes.strokes[character];
    if (strokes) {
      result[character] = strokes;
    }
  }
  return result;
}
