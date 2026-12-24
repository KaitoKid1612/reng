import "server-only";

import { pickDailyItem } from "@/lib/daily-kanji";
import { kanjiCardPath } from "@/lib/jlpt-list-pages";
import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";
import { KANJI_LEVELS } from "@/lib/kanji-levels";
import { strokesOf } from "@/lib/server/kanji-strokes";

import type { DailyKanji } from "@/lib/daily-kanji";

/** The kanji of a "YYYY-MM-DD" day, one per level. */
export function listDailyKanji(day: string): DailyKanji[] {
  return KANJI_LEVELS.flatMap((level) => {
    const item = pickDailyItem(KANJI_LEVEL_DATA[level].items, day);
    // A compound shows the character at work; its own reading alone would repeat the meaning.
    const word = item?.words.find(({ written }) => written !== item.kanji) ?? item?.words[0];
    if (!item || !word) {
      return [];
    }
    return [
      {
        level,
        kanji: item.kanji,
        hanViet: item.hanViet,
        meaning: item.meaning,
        word: { written: word.written, reading: word.reading, meaning: word.meaning },
        strokes: strokesOf([item.kanji])[item.kanji] ?? [],
        href: kanjiCardPath(level, item),
      },
    ];
  });
}
