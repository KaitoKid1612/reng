import type { JlptVocab, JlptVocabLevelData } from "@/lib/jlpt-vocab-schema";

// JLPT vocabulary by topic for Vietnamese learners. Each word has its reading, meaning, the
// Sino-Vietnamese reading of a kanji word (経験 → kinh nghiệm), and one sentence written the way
// the exam writes its "fill the blank" part (もんだい3): at N4 mostly kana with spaces, at N3 with the
// kanji of the level and no spaces; the word in the form the sentence needs, and three wrong words
// in that same form. A word with a near synonym also feeds the "same meaning" part (もんだい4).
// Reng writes all of it; nothing is copied.
export const VOCAB_LEVELS = ["n4", "n3"] as const;
export type VocabLevel = (typeof VOCAB_LEVELS)[number];
export const VOCAB_LEVEL_LABELS: Record<VocabLevel, string> = { n4: "N4", n3: "N3" };

/** The N4 booklet writes the part names in kana (もんだい3); the N3 booklet writes 問題3. */
export function paperWording(level: VocabLevel, text: string) {
  return level === "n3" ? text.replaceAll("もんだい", "問題") : text;
}

export const VOCAB_POS = [
  "noun",
  "suru-noun",
  "verb",
  "i-adjective",
  "na-adjective",
  "adverb",
  "katakana",
  "expression",
] as const;
export type VocabPos = (typeof VOCAB_POS)[number];

export const VOCAB_POS_LABELS: Record<VocabPos, string> = {
  noun: "danh từ",
  "suru-noun": "danh từ + する",
  verb: "động từ",
  "i-adjective": "tính từ い",
  "na-adjective": "tính từ な",
  adverb: "phó từ",
  katakana: "từ ngoại lai",
  expression: "cụm từ",
};

const BLANK = /\[\[(.+?)\]\]/gu;

export type { JlptVocab, JlptVocabLevelData };

/** The word as the sentence uses it, inside [[ ]]. */
export function blankOf(sentence: string) {
  return [...sentence.matchAll(BLANK)].map((match) => match[1]);
}

/** The sentence with its blank shown as the exam does: （　　）. */
export function withBlank(sentence: string) {
  return sentence.replace(BLANK, "（　　）");
}

/** The sentence with the word filled in, for reading the example. */
export function withWord(sentence: string) {
  return sentence.replace(BLANK, "$1");
}

export function isVocabLevel(value: string): value is VocabLevel {
  return (VOCAB_LEVELS as readonly string[]).includes(value);
}

// The words the official N4 sample papers asked about in their vocabulary parts (もんだい3–5), by
// reading in dictionary form. A test keeps `paper` on the items equal to this list.
export const N4_PAPER_WORDS: Record<string, number[]> = {
  かわく: [2012],
  ねっしん: [2012],
  きょうみ: [2012],
  ルール: [2012],
  ようい: [2012],
  そうだん: [2012],
  はこぶ: [2012],
  きけん: [2012],
  とめる: [2012],
  しゅっぱつ: [2012],
  ていねい: [2012],
  うまい: [2012],
  ねぼう: [2012],
  ほめる: [2012],
  るす: [2012, 2018],
  しんせつ: [2012],
  にがい: [2012],
  わる: [2012],
  ちこく: [2012],
  しんぱい: [2018],
  ゆめ: [2018],
  ぜひ: [2018],
  せつめい: [2018],
  かたい: [2018],
  さそう: [2018],
  センチ: [2018],
  くらべる: [2018],
  みつかる: [2018],
  アルバイト: [2018],
  すいえい: [2018],
  びっくり: [2018],
  うつくしい: [2018],
  ゆにゅう: [2018],
  さいきん: [2018],
  おと: [2018],
  けんがく: [2018],
  かざる: [2018],
  こうじ: [2018],
};
