import { withBlank } from "@/lib/jlpt-vocab";
import { buildReadingTraps } from "@/lib/reading-traps";

import type { JlptVocab, VocabPos } from "@/lib/jlpt-vocab";

// Vocabulary practice in the exam's shapes: pick the reading of a word in kanji among look-alike
// readings (もんだい1), fill the blank of a sentence (もんだい3) with the author's three same-form
// wrong words, pick the word or phrase closest in meaning (もんだい4); and two memory drills, the
// Vietnamese meaning of a word and the word for a Vietnamese meaning. Every question is a choice
// of four, nothing is saved.
export const VOCAB_KINDS = ["reading", "fill", "similar", "meaning", "word"] as const;
export type VocabKind = (typeof VOCAB_KINDS)[number];

export const VOCAB_KIND_LABELS: Record<VocabKind, string> = {
  reading: "Chọn cách đọc chữ Hán (もんだい1)",
  fill: "Điền từ vào câu (もんだい3)",
  similar: "Chọn từ gần nghĩa (もんだい4)",
  meaning: "Chọn nghĩa tiếng Việt",
  word: "Chọn từ tiếng Nhật theo nghĩa",
};

// The exam mode asks the kinds the paper has, in its order and in its proportions: the official
// N4 papers of 2012 and 2018 ask 9 readings, 9–10 blanks and 5 paraphrases. Kanji spelling
// (もんだい2) and usage (もんだい5) need authored options Reng does not have yet.
export const VOCAB_EXAM_KINDS = ["reading", "fill", "similar"] as const;
const VOCAB_EXAM_WEIGHTS: Readonly<Record<(typeof VOCAB_EXAM_KINDS)[number], number>> = {
  reading: 9,
  fill: 10,
  similar: 5,
};

const OPTION_COUNT = 4;
const KANJI = /\p{Script=Han}/u;

export interface VocabQuestion {
  id: string;
  kind: VocabKind;
  item: JlptVocab;
  // The text shown above the options: the sentence with its blank, the word or its meaning.
  prompt: string;
  options: string[];
  answerIndex: number;
}

function shuffle<T>(items: readonly T[], random: () => number) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function choose(answer: string, wrong: readonly string[], random: () => number) {
  const distractors = [...new Set(wrong)].filter((value) => value !== answer);
  if (distractors.length < OPTION_COUNT - 1) {
    return null;
  }
  const options = shuffle([answer, ...distractors.slice(0, OPTION_COUNT - 1)], random);
  return { options, answerIndex: options.indexOf(answer) };
}

// The senses of a meaning, without notes in brackets: "đến muộn, trễ giờ (học, làm)" gives
// "đến muộn" and "trễ giờ".
function sensesOf(meaning: string) {
  return meaning
    .replace(/\([^)]*\)/gu, "")
    .split(/[,;]/u)
    .map((sense) => sense.trim().toLowerCase())
    .filter(Boolean);
}

// The synonym questions offer a word's `similar`, or its reading when it has none.
function synonymValue(item: JlptVocab) {
  return item.similar ?? item.reading;
}

// One synonym holding the other (おなかがいっぱい and いっぱい, 自分で勉強する and 勉強する)
// reads as the same answer; values under three characters (だい) match too much by chance.
function sharesSynonym(item: JlptVocab, other: JlptVocab) {
  const [a, b] = [synonymValue(item), synonymValue(other)];
  const shorter = a.length <= b.length ? a : b;
  return [...shorter].length >= 3 && (a.includes(b) || b.includes(a));
}

// Two words that share a sense (準備 and 用意 are both "chuẩn bị"), that name each other as
// synonyms or whose synonyms overlap would both be right, so neither is a wrong option for the
// other.
function isNearSynonym(item: JlptVocab, other: JlptVocab) {
  const senses = new Set(sensesOf(item.meaning));
  return (
    sensesOf(other.meaning).some((sense) => senses.has(sense)) ||
    Boolean(item.similar?.includes(other.reading)) ||
    Boolean(other.similar?.includes(item.reading)) ||
    sharesSynonym(item, other)
  );
}

// Wrong options for the meaning, word and synonym questions come first from words of the same
// part of speech, so the options look alike, then from any word; never from a near-synonym.
function othersFirst(item: JlptVocab, pool: readonly JlptVocab[], random: () => number) {
  const others = pool.filter((other) => other !== item && !isNearSynonym(item, other));
  const samePos = (pos: VocabPos) => others.filter((other) => other.pos === pos);
  return [...shuffle(samePos(item.pos), random), ...shuffle(others, random)];
}

// The kana written around the kanji (お in お祝い, しい in 楽しい).
function visibleKana(word: string) {
  const chars = [...word];
  const first = chars.findIndex((char) => KANJI.test(char));
  const last = chars.findLastIndex((char) => KANJI.test(char));
  return { prefix: chars.slice(0, first).join(""), suffix: chars.slice(last + 1).join("") };
}

// Wrong readings that keep the kana in plain sight, since a reading that changes them gives
// itself away. Look-alike readings come first (しゅうかん / しゅかん); a short kanji part such as
// 眠 in 眠る has too few, so the paper's other trap follows: readings of other words written with
// the same kana (楽しかった next to いそがしかった, かなしかった).
function readingOptions(item: JlptVocab, pool: readonly JlptVocab[], random: () => number) {
  const { prefix, suffix } = visibleKana(item.word);
  const fits = (reading: string) =>
    reading.startsWith(prefix) &&
    reading.endsWith(suffix) &&
    reading.length > prefix.length + suffix.length;
  if (!fits(item.reading)) {
    return null;
  }
  const traps = shuffle(buildReadingTraps(item.reading, 12, random).filter(fits), random);
  const sameKana = shuffle(
    pool.filter((other) => {
      const kana = visibleKana(other.word);
      return (
        other !== item &&
        KANJI.test(other.word) &&
        kana.prefix === prefix &&
        kana.suffix === suffix &&
        fits(other.reading)
      );
    }),
    random,
  )
    .map((other) => other.reading)
    // Readings of about the same length first, so none stands out at a glance (さら, not けんぶつ).
    .toSorted(
      (a, b) => Math.abs(a.length - item.reading.length) - Math.abs(b.length - item.reading.length),
    );
  return choose(item.reading, [...traps, ...sameKana], random);
}

function buildQuestion(
  item: JlptVocab,
  kind: VocabKind,
  pool: readonly JlptVocab[],
  random: () => number,
): VocabQuestion | null {
  const id = `${kind}:${item.word}:${item.reading}`;
  if (kind === "reading") {
    // Only a word written with kanji has a reading to ask.
    const choice = KANJI.test(item.word) ? readingOptions(item, pool, random) : null;
    return choice && { id, kind, item, prompt: item.word, ...choice };
  }
  if (kind === "fill") {
    const answer = item.example.ja.match(/\[\[(.+?)\]\]/u)?.[1] ?? "";
    const choice = choose(answer, item.example.choices, random);
    return choice && { id, kind, item, prompt: withBlank(item.example.ja), ...choice };
  }
  if (kind === "similar") {
    if (!item.similar) {
      return null;
    }
    const wrong = othersFirst(item, pool, random)
      .map(synonymValue)
      .filter((value) => value !== item.reading);
    const choice = choose(item.similar, wrong, random);
    return choice && { id, kind, item, prompt: item.reading, ...choice };
  }
  if (kind === "word") {
    const wrong = othersFirst(item, pool, random).map((other) => other.word);
    const choice = choose(item.word, wrong, random);
    return choice && { id, kind, item, prompt: item.meaning, ...choice };
  }
  const wrong = othersFirst(item, pool, random).map((other) => other.meaning);
  const choice = choose(item.meaning, wrong, random);
  return choice && { id, kind, item, prompt: item.word, ...choice };
}

// How many questions of each kind an exam-mode session of `count` asks: the paper's proportions,
// rounded by largest remainder so the counts add up to `count`.
function examTargets(count: number) {
  const total = VOCAB_EXAM_KINDS.reduce((sum, kind) => sum + VOCAB_EXAM_WEIGHTS[kind], 0);
  const shares = VOCAB_EXAM_KINDS.map((kind) => (count * VOCAB_EXAM_WEIGHTS[kind]) / total);
  const targets = shares.map(Math.floor);
  const byRemainder = shares
    .map((share, index) => ({ index, remainder: share - Math.floor(share) }))
    .toSorted((a, b) => b.remainder - a.remainder);
  for (const { index } of byRemainder.slice(0, count - targets.reduce((a, b) => a + b, 0))) {
    targets[index] += 1;
  }
  return new Map(VOCAB_EXAM_KINDS.map((kind, index) => [kind, targets[index]]));
}

// The exam mode fills the scarcest kind first (98 of 394 N4 words have a synonym, 356 have
// kanji), each from the words that can be asked it; a kind short of words leaves its places to
// the others. Questions come grouped in the paper's order: readings, then blanks, then synonyms.
function createExamSession(
  items: readonly JlptVocab[],
  count: number,
  pool: readonly JlptVocab[],
  random: () => number,
) {
  const order = shuffle(items, random);
  const size = Math.min(count, items.length);
  const targets = examTargets(size);
  const asked = new Set<JlptVocab>();
  const questions: VocabQuestion[] = [];
  for (const kind of VOCAB_EXAM_KINDS.toSorted(
    (a, b) => VOCAB_EXAM_WEIGHTS[a] - VOCAB_EXAM_WEIGHTS[b],
  )) {
    let left = targets.get(kind) ?? 0;
    for (const item of order) {
      if (left === 0) {
        break;
      }
      const question = asked.has(item) ? null : buildQuestion(item, kind, pool, random);
      if (question) {
        questions.push(question);
        asked.add(item);
        left -= 1;
      }
    }
  }
  for (const item of order) {
    if (questions.length >= size) {
      break;
    }
    for (const kind of asked.has(item) ? [] : VOCAB_EXAM_KINDS) {
      const question = buildQuestion(item, kind, pool, random);
      if (question) {
        questions.push(question);
        asked.add(item);
        break;
      }
    }
  }
  const paperOrder: readonly VocabKind[] = VOCAB_EXAM_KINDS;
  return questions.toSorted((a, b) => paperOrder.indexOf(a.kind) - paperOrder.indexOf(b.kind));
}

/**
 * One question per word, the chosen kinds taking turns; a word that cannot be asked one kind (no
 * kanji, no synonym) gets the next, so every word in the session is asked once. The exam mode
 * asks the paper's kinds in its proportions instead.
 */
export function createVocabSession(
  items: readonly JlptVocab[],
  kinds: readonly VocabKind[] | "exam",
  count: number,
  pool: readonly JlptVocab[] = items,
  random: () => number = Math.random,
): VocabQuestion[] {
  if (kinds === "exam") {
    return createExamSession(items, count, pool, random);
  }
  if (!kinds.length) {
    return [];
  }
  const questions: VocabQuestion[] = [];
  for (const [index, item] of shuffle(items, random).entries()) {
    if (questions.length >= count) {
      break;
    }
    for (let step = 0; step < kinds.length; step++) {
      const question = buildQuestion(item, kinds[(index + step) % kinds.length], pool, random);
      if (question) {
        questions.push(question);
        break;
      }
    }
  }
  return questions;
}
