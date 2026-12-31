// The 300 words of the official HSK 1 list (November 2025 syllabus), in the order the HSK 1 course
// teaches them. Each word has its pinyin, Sino-Vietnamese reading, meaning and one sentence that
// only uses words taught up to that lesson. Reng writes the sentences and meanings.
export interface HskWord {
  id: string;
  lesson: number;
  word: string;
  reading: string;
  hanViet: string;
  meaning: string;
  example: { text: string; reading: string; meaning: string };
}

export interface HskLessonGroup {
  lesson: number;
  title: string;
}

export const HSK_VOCAB_PATH = "/hsk-vocab/1";

export function hskLessonHref(lesson: number) {
  return lesson === 1 ? HSK_VOCAB_PATH : `${HSK_VOCAB_PATH}/lessons/${lesson}`;
}

export const HSK_VOCAB_KINDS = ["meaning", "word", "pinyin"] as const;
export type HskVocabKind = (typeof HSK_VOCAB_KINDS)[number];

export const HSK_VOCAB_KIND_LABELS: Record<HskVocabKind, string> = {
  meaning: "Nhìn chữ Hán, chọn nghĩa",
  word: "Nhìn nghĩa, chọn chữ Hán",
  pinyin: "Nhìn chữ Hán, chọn pinyin đúng thanh",
};

export interface HskVocabQuestion {
  id: string;
  kind: HskVocabKind;
  item: HskWord;
  prompt: string;
  options: string[];
  answerIndex: number;
}

const OPTION_COUNT = 4;
const TONES = ["āáǎà", "ēéěè", "īíǐì", "ōóǒò", "ūúǔù", "ǖǘǚǜ"];
// Their tone changes with the next syllable, so no single reading is the only right one.
const CHANGING_TONES = new Set(["不", "一"]);

function shuffle<T>(items: readonly T[], random: () => number) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

/** The same syllables with one tone mark changed: the mistake beginners make most. */
export function wrongTones(reading: string) {
  return [...reading].flatMap((letter, position) => {
    const row = TONES.find((marks) => marks.includes(letter));
    return row
      ? [...row]
          .filter((mark) => mark !== letter)
          .map((mark) => reading.slice(0, position) + mark + reading.slice(position + 1))
      : [];
  });
}

function sensesOf(meaning: string) {
  return meaning
    .replace(/\([^)]*\)/gu, "")
    .split(/[,;/]/u)
    .map((sense) => sense.trim().toLowerCase())
    .filter(Boolean);
}

// Two words sharing a sense (哪儿 and 哪里) would both be right, so neither is a wrong option for
// the other.
function sharesSense(item: HskWord, other: HskWord) {
  const senses = new Set(sensesOf(item.meaning));
  return sensesOf(other.meaning).some((sense) => senses.has(sense));
}

function buildQuestion(
  item: HskWord,
  kind: HskVocabKind,
  pool: readonly HskWord[],
  random: () => number,
): HskVocabQuestion | null {
  const others = () =>
    shuffle(
      pool.filter((other) => other.id !== item.id && !sharesSense(item, other)),
      random,
    );
  const [prompt, answer, wrong] = {
    meaning: () => [item.word, item.meaning, others().map((other) => other.meaning)] as const,
    word: () => [item.meaning, item.word, others().map((other) => other.word)] as const,
    pinyin: () =>
      [
        item.word,
        item.reading,
        CHANGING_TONES.has(item.word) ? [] : shuffle(wrongTones(item.reading), random),
      ] as const,
  }[kind]();
  const distractors = [...new Set(wrong)].filter((option) => option !== answer);
  if (distractors.length < OPTION_COUNT - 1) {
    return null;
  }
  const options = shuffle([answer, ...distractors.slice(0, OPTION_COUNT - 1)], random);
  const id = `${kind}:${item.id}`;
  return { id, kind, item, prompt, options, answerIndex: options.indexOf(answer) };
}

/** One question per word, the chosen kinds taking turns; a word without tone marks gets the next. */
export function createHskVocabSession(
  items: readonly HskWord[],
  kinds: readonly HskVocabKind[],
  count: number,
  pool: readonly HskWord[] = items,
  random: () => number = Math.random,
) {
  return shuffle(items, random)
    .slice(0, count)
    .flatMap((item, index) => {
      for (let step = 0; step < kinds.length; step += 1) {
        const question = buildQuestion(item, kinds[(index + step) % kinds.length], pool, random);
        if (question) {
          return [question];
        }
      }
      return [];
    });
}
