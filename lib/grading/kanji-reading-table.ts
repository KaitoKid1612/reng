import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

import { toHiragana } from "wanakana";

import { createReadingMatcher } from "@/lib/grading/kana-reading";
import { KANJI_LEVELS } from "@/lib/jlpt-kanji";

import type { ReadingTable } from "@/lib/grading/kana-reading";

// Builds content/kanji/readings.json, the table kana answers are graded with, from Reng's own
// data: the readings of the JLPT kanji lists and every word Reng writes in kanji with its kana
// (kanji list words, JLPT vocabulary, Minna and N3 lesson vocabulary). Node only: scripts and
// tests read it, the app imports the JSON it writes.

export interface WrittenWord {
  written: string;
  reading: string;
}

interface KanjiListItem {
  kanji: string;
  on: string[];
  kun: string[];
  words: WrittenWord[];
}

const KANA_WORD = /^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u;
const KANA = /^[\p{Script=Hiragana}\p{Script=Katakana}ー]$/u;
const WRITTEN_WORD = /^[\p{Script=Han}々\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u;

// "〜から 来ました。" → "から来ました": the marks around vocabulary entries are not part of the word.
function cleanWord(value: string) {
  return value.normalize("NFKC").replace(/[\s〜~－\-…。、！？!?.]/gu, "");
}

// "ふん／ぷん" lists alternative readings of the same writing.
function splitAlternatives(value: string) {
  return value.normalize("NFKC").split(/[/／]/u);
}

// The kana a written word shares with its reading at either end are typed as they are, so only
// the kanji core is kept: 手伝う てつだう gives 手伝 てつだ, which also reads 手伝って; お兄さん
// おにいさん gives 兄 にい.
function kanjiCore(written: string, reading: string): WrittenWord {
  const form = Array.from(written);
  const kana = Array.from(reading);
  while (form.length > 1 && KANA.test(form[0] ?? "") && form[0] === kana[0]) {
    form.shift();
    kana.shift();
  }
  while (form.length > 1 && KANA.test(form.at(-1) ?? "") && form.at(-1) === kana.at(-1)) {
    form.pop();
    kana.pop();
  }
  return { written: form.join(""), reading: kana.join("") };
}

// The written forms paired with their readings, for those that are a single plain word.
function toWords(written: string, reading: string): WrittenWord[] {
  const writtenForms = splitAlternatives(written).map(cleanWord);
  const readings = splitAlternatives(reading).map(cleanWord);
  if (writtenForms.length !== 1 && writtenForms.length !== readings.length) {
    return [];
  }
  return readings.flatMap((kana, index) => {
    const form = writtenForms[writtenForms.length === 1 ? 0 : index] ?? "";
    return WRITTEN_WORD.test(form) && /\p{Script=Han}/u.test(form) && KANA_WORD.test(kana)
      ? [kanjiCore(form, kana)]
      : [];
  });
}

// A kun'yomi is listed with its okurigana in brackets ("い(く)") and a suffix with a dash ("-び").
function kanjiReadings(item: KanjiListItem) {
  const readings = [
    ...item.on.map((reading) => toHiragana(reading)),
    ...item.kun.map((reading) => reading.replace(/\(.*\)$/u, "").replace(/^-|-$/gu, "")),
  ];
  return [...new Set(readings.filter((reading) => reading !== ""))];
}

// Every { jp, kanji } vocabulary entry anywhere in a lesson or starter file.
function collectLessonVocab(value: unknown, words: WrittenWord[]) {
  if (Array.isArray(value)) {
    for (const item of value) {
      collectLessonVocab(item, words);
    }
    return;
  }
  if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record.jp === "string" && typeof record.kanji === "string") {
      words.push(...toWords(record.kanji, record.jp));
    }
    for (const item of Object.values(record)) {
      collectLessonVocab(item, words);
    }
  }
}

async function readJson(path: string): Promise<unknown> {
  return JSON.parse(await readFile(path, "utf8"));
}

async function readLessonFolder(folder: string, words: WrittenWord[]) {
  const files = (await readdir(folder)).filter((file) => file.endsWith(".json")).sort();
  for (const file of files) {
    collectLessonVocab(await readJson(join(folder, file)), words);
  }
}

export async function buildReadingTable(root = "."): Promise<ReadingTable> {
  const kanji: Record<string, string[]> = {};
  const words: WrittenWord[] = [];
  for (const level of KANJI_LEVELS) {
    const data = (await readJson(join(root, "content/kanji", `${level}.json`))) as {
      items: KanjiListItem[];
    };
    for (const item of data.items) {
      kanji[item.kanji] = kanjiReadings(item);
      words.push(...item.words.flatMap((word) => toWords(word.written, word.reading)));
    }
  }
  for (const level of ["n4", "n3"]) {
    const data = (await readJson(join(root, "content/vocab", `${level}.json`))) as {
      items: { word: string; reading: string }[];
    };
    words.push(...data.items.flatMap((item) => toWords(item.word, item.reading)));
  }
  await readLessonFolder(join(root, "content/starters"), words);
  await readLessonFolder(join(root, "content/lessons"), words);

  // Only the words the kanji readings cannot already spell are kept, so the table stays small.
  // A word voiced as the end of a compound (会社 がいしゃ from 旅行会社, 箱 ばこ) is left out too:
  // read after another kanji it is spelled already, and on its own it is not read that way.
  const byKanji = createReadingMatcher({ kanji, words: {} });
  const extra = new Map<string, Set<string>>();
  for (const word of words) {
    if (
      !byKanji(word.written, word.reading) &&
      !byKanji(`一${word.written}`, `いち${word.reading}`)
    ) {
      extra.set(word.written, (extra.get(word.written) ?? new Set()).add(word.reading));
    }
  }
  const sortedKanji = Object.fromEntries(
    Object.entries(kanji).sort(([first], [second]) => first.localeCompare(second, "ja")),
  );
  const sortedWords = Object.fromEntries(
    [...extra]
      .sort(([first], [second]) => first.localeCompare(second, "ja"))
      .map(([written, readings]) => [written, [...readings].sort()]),
  );
  return { kanji: sortedKanji, words: sortedWords };
}
