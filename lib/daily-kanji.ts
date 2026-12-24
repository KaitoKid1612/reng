import { readFields, readList, readOneOf, readText } from "@/lib/json-fields";
import { KANJI_LEVELS } from "@/lib/kanji-levels";

import type { KanjiLevel } from "@/lib/kanji-levels";

/** The kanji of the day at one level, as /api/daily-kanji sends it. */
export interface DailyKanji {
  level: KanjiLevel;
  kanji: string;
  hanViet: string;
  meaning: string;
  word: { written: string; reading: string; meaning: string };
  // Stroke paths in writing order (lib/kanji-strokes.ts).
  strokes: string[];
  // The character's card, with its memory tip and words.
  href: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;
// A step that shares no factor with the level's size walks through every character before one
// comes back, and keeps two days in a row out of the same topic group.
const STEP = 37;

function greatestCommonDivisor(first: number, second: number): number {
  return second === 0 ? first : greatestCommonDivisor(second, first % second);
}

/** The character of a "YYYY-MM-DD" day: the same for everyone, a new one each day. */
export function pickDailyItem<Item>(items: readonly Item[], day: string): Item | null {
  if (items.length === 0) {
    return null;
  }
  let step = STEP;
  while (greatestCommonDivisor(step, items.length) !== 1) {
    step += 1;
  }
  const dayNumber = Math.floor(Date.parse(`${day}T00:00:00Z`) / DAY_MS);
  return items[(dayNumber * step) % items.length];
}

interface LevelledClass {
  name: string;
  subject: "japanese" | "chinese";
  // "jlpt-n4", or "balanced" for a class without a JLPT level.
  dailyFormat: string;
}

const LEVEL_IN_TEXT = /n\s?([1-5])(?!\d)/iu;

function levelOf(text: string): KanjiLevel | null {
  const level = Number(LEVEL_IN_TEXT.exec(text)?.[1] ?? 0);
  if (!level) {
    return null;
  }
  if (level >= 5) {
    return "n5";
  }
  // Reng's kanji stop at N3, so an N2 class starts from there.
  return level === 4 ? "n4" : "n3";
}

/**
 * The kanji level that suits a learner's Japanese classes: the hardest one their daily sets or
 * names point to, N5 when nothing says; null without a Japanese class.
 */
export function kanjiLevelOfClasses(classes: readonly LevelledClass[]): KanjiLevel | null {
  const japanese = classes.filter((item) => item.subject === "japanese");
  if (japanese.length === 0) {
    return null;
  }
  const levels = japanese.map((item) => levelOf(item.dailyFormat) ?? levelOf(item.name));
  return levels.find((level) => level === "n3") ?? levels.find((level) => level === "n4") ?? "n5";
}

function readDailyKanji(value: unknown): DailyKanji {
  const item = readFields(value);
  const word = readFields(item.word);
  return {
    level: readOneOf(item.level, KANJI_LEVELS),
    kanji: readText(item.kanji),
    hanViet: readText(item.hanViet),
    meaning: readText(item.meaning),
    word: {
      written: readText(word.written),
      reading: readText(word.reading),
      meaning: readText(word.meaning),
    },
    strokes: readList(item.strokes, readText),
    href: readText(item.href),
  };
}

/** Reads the answer of /api/daily-kanji, one character per level; throws on a wrong field. */
export function parseDailyKanji(value: unknown): DailyKanji[] {
  return readList(readFields(value).characters, readDailyKanji);
}
