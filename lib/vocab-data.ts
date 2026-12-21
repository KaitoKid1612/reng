import n3 from "@/content/vocab/n3.json";
import n4 from "@/content/vocab/n4.json";
import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";
import { parseVocabLevel } from "@/lib/jlpt-vocab-schema";

import type { KanjiLevel } from "@/lib/jlpt-kanji";
import type { JlptVocabLevelData, VocabLevel } from "@/lib/jlpt-vocab";

// Example sentences may use the kanji of Reng's lists up to the word's level, nothing else.
function kanjiUpTo(levels: readonly KanjiLevel[]) {
  return new Set(
    levels.flatMap((level) => KANJI_LEVEL_DATA[level].items.map((item) => item.kanji)),
  );
}

export const VOCAB_LEVEL_DATA: Record<VocabLevel, JlptVocabLevelData> = {
  n4: parseVocabLevel(n4, kanjiUpTo(["n5", "n4"])),
  n3: parseVocabLevel(n3, kanjiUpTo(["n5", "n4", "n3"])),
};
