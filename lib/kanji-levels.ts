// The JLPT levels Reng has kanji for, apart from lib/jlpt-kanji.ts so that browser code can name a
// level without the Zod schemas of the kanji files.
export const KANJI_LEVELS = ["n5", "n4", "n3"] as const;
export type KanjiLevel = (typeof KANJI_LEVELS)[number];

export const KANJI_LEVEL_LABELS: Record<KanjiLevel, string> = { n5: "N5", n4: "N4", n3: "N3" };

/** Where a browser keeps the best timed-challenge score of a level, or of one of its groups. */
export function bestScoreKey(level: string, groupId?: string) {
  return `reng:kanji-challenge:${level}${groupId ? `:${groupId}` : ""}`;
}
