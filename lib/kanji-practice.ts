import { toHiragana } from "wanakana";

import { createItemId, MAX_QUESTIONS } from "@/lib/lesson-draft";
import { buildReadingTraps } from "@/lib/reading-traps";

import type { DraftContent, DraftQuestion } from "@/lib/lesson-draft";

// Character practice reuses the lesson's own vocabulary, for Japanese kanji and Chinese hanzi
// alike: the written form comes from the lesson and the only accepted reading is the one the
// teacher wrote, kana or pinyin (docs/07: readings are declared, never inferred). No outside
// dictionary data is needed.
export type CharacterLang = "ja" | "zh-Hans" | "zh-Hant";

export interface KanjiWord {
  id: string;
  written: string;
  reading: string;
  meaning: string;
  lang: CharacterLang;
  // Wrong written forms that look like this one (学校 → 宇校, 学枚), offered before other words'
  // forms when the learner picks the kanji, as the JLPT does.
  writtenDistractors?: string[];
}

export const KANJI_QUESTION_KINDS = ["reading", "readingChoice", "written", "meaning"] as const;
export type KanjiQuestionKind = (typeof KANJI_QUESTION_KINDS)[number];

export const KANJI_KIND_LABELS: Record<KanjiQuestionKind, string> = {
  reading: "Đọc chữ: nhìn chữ Hán, gõ cách đọc",
  readingChoice: "Chọn cách đọc: bốn cách đọc gần giống nhau, như đề JLPT",
  written: "Nhận mặt chữ: chọn chữ Hán đúng",
  meaning: "Hiểu nghĩa: chọn nghĩa tiếng Việt",
};

const KANJI_TAG = "kanji";
// Marks the vocabulary item a generated question came from, so it is not generated twice.
const SOURCE_TAG_PREFIX = "kanji:";
const MAX_OPTIONS = 4;
const HAN = /\p{Script=Han}/u;
const AFFIX_MARKS = /[〜～~]/gu;
const AFFIX_MARK = /[〜～~]/u;

interface VocabSource {
  id: string;
  jp: string;
  kanji?: string;
  vi: string;
}

export function extractKanjiWords(vocab: readonly VocabSource[]): KanjiWord[] {
  return vocab
    .filter((item) => item.kanji && HAN.test(item.kanji) && item.jp.trim() && item.vi.trim())
    .map((item) => ({
      id: item.id,
      written: (item.kanji ?? "").trim(),
      reading: item.jp.trim(),
      meaning: item.vi.trim(),
      lang: "ja",
    }));
}

interface HanziSource {
  id: string;
  text: string;
  reading: string;
  meaning: string;
}

// Chinese lessons write each word in hanzi with its pinyin, so every word with both is practised.
export function extractHanziWords(
  vocab: readonly HanziSource[],
  lang: Exclude<CharacterLang, "ja">,
): KanjiWord[] {
  return vocab
    .filter((item) => HAN.test(item.text) && item.reading.trim() && item.meaning.trim())
    .map((item) => ({
      id: item.id,
      written: item.text.trim(),
      reading: item.reading.trim(),
      meaning: item.meaning.trim(),
      lang,
    }));
}

// Spaces, the "〜" of counters/suffixes and a final 。 are ignored, and katakana counts as
// its hiragana, so "〜にん" matches "にん" and "いい てんきですね" matches "いいてんきですね".
function normalizeReading(value: string) {
  return toHiragana(
    value.normalize("NFKC").replace(AFFIX_MARKS, "").replace(/\s+/gu, "").replace(/。$/u, ""),
  );
}

// Practice is not graded, so pinyin ignores letter case, spaces between syllables and a final
// full stop; tone marks still count (a tone number typed in the field becomes its mark).
function normalizePinyin(value: string) {
  return value
    .normalize("NFC")
    .toLowerCase()
    .replace(/\s+/gu, "")
    .replace(/[。.]$/u, "");
}

const OPTIONAL_PART = /［([^］]*)］/u;

// Every reading a vocabulary line allows: ／ separates alternatives (〜ふん／〜ぷん, つま／かない),
// ［な］ or ［お］ may be left out or typed, and a usage note such as ［おかねを～］ is not part of
// the reading at all.
export function readingVariants(reading: string): string[] {
  const variants = new Set<string>();
  function expand(text: string) {
    const match = OPTIONAL_PART.exec(text);
    if (!match) {
      variants.add(text);
      return;
    }
    const before = text.slice(0, match.index);
    const after = text.slice(match.index + match[0].length);
    expand(before + after);
    if (!AFFIX_MARK.test(match[1])) {
      expand(before + match[1] + after);
    }
  }
  for (const alternative of reading.split(/[／/]/u)) {
    expand(alternative);
  }
  return [...variants];
}

export function isCorrectReading(word: KanjiWord, answer: string) {
  if (word.lang !== "ja") {
    const given = normalizePinyin(answer);
    return given !== "" && given === normalizePinyin(word.reading);
  }
  const given = normalizeReading(answer);
  return (
    given !== "" &&
    readingVariants(word.reading).some((variant) => normalizeReading(variant) === given)
  );
}

function shuffle<T>(items: readonly T[], random: () => number) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

// The correct value plus up to three wrong ones: the preferred ones first (look-alike forms,
// reading traps), then values of other words of the lesson.
function buildOptions(
  word: KanjiWord,
  words: readonly KanjiWord[],
  field: "written" | "meaning" | "reading",
  random: () => number,
  preferred: readonly string[] = [],
) {
  const others = shuffle(
    [...new Set(words.map((item) => item[field]))].filter(
      (value) => value !== word[field] && !preferred.includes(value),
    ),
    random,
  );
  const distractors = [...new Set(preferred)]
    .filter((value) => value !== word[field])
    .concat(others)
    .slice(0, MAX_OPTIONS - 1);
  if (!distractors.length) {
    return null;
  }
  const options = shuffle([word[field], ...distractors], random);
  return { options, answerIndex: options.indexOf(word[field]) };
}

function preferredOptions(word: KanjiWord, kind: KanjiQuestionKind, random: () => number) {
  if (kind === "written") {
    return shuffle(word.writtenDistractors ?? [], random);
  }
  if (kind === "readingChoice" && word.lang === "ja") {
    return buildReadingTraps(word.reading, MAX_OPTIONS - 1, random);
  }
  return [];
}

const CHOICE_FIELD: Record<
  Exclude<KanjiQuestionKind, "reading">,
  "written" | "meaning" | "reading"
> = { readingChoice: "reading", written: "written", meaning: "meaning" };

export interface KanjiQuestion {
  id: string;
  kind: KanjiQuestionKind;
  word: KanjiWord;
  // Empty for reading questions, which are typed.
  options: string[];
  answerIndex: number;
}

function buildQuestion(
  word: KanjiWord,
  kind: KanjiQuestionKind,
  words: readonly KanjiWord[],
  random: () => number,
): KanjiQuestion {
  if (kind !== "reading") {
    const choice = buildOptions(
      word,
      words,
      CHOICE_FIELD[kind],
      random,
      preferredOptions(word, kind, random),
    );
    if (choice) {
      return { id: `${kind}:${word.id}`, kind, word, ...choice };
    }
  }
  // A lesson with a single kanji word has nothing to choose between, so it is read instead.
  return { id: `reading:${word.id}`, kind: "reading", word, options: [], answerIndex: -1 };
}

// Each word appears once per session; the chosen kinds take turns.
export function createKanjiSession(
  words: readonly KanjiWord[],
  kinds: readonly KanjiQuestionKind[],
  count: number,
  random: () => number = Math.random,
): KanjiQuestion[] {
  if (!kinds.length) {
    return [];
  }
  return shuffle(words, random)
    .slice(0, Math.max(0, Math.min(count, words.length)))
    .map((word, index) => buildQuestion(word, kinds[index % kinds.length], words, random));
}

export function isCorrectKanjiAnswer(question: KanjiQuestion, answer: string) {
  return question.kind === "reading"
    ? isCorrectReading(question.word, answer)
    : answer === String(question.answerIndex);
}

export interface KanjiRecord {
  questionId: string;
  answer: string;
  correct: boolean;
}

export interface KanjiPracticeState {
  phase: "idle" | "answering" | "feedback" | "result";
  questions: KanjiQuestion[];
  index: number;
  records: KanjiRecord[];
}

export const initialKanjiPractice: KanjiPracticeState = {
  phase: "idle",
  questions: [],
  index: 0,
  records: [],
};

export type KanjiPracticeAction =
  | { type: "start"; questions: KanjiQuestion[] }
  | { type: "submit"; answer: string }
  // "Không biết": the learner sees the answer and the word counts as a mistake to practise again.
  | { type: "giveUp" }
  | { type: "next" }
  | { type: "reset" };

export function kanjiPracticeReducer(
  state: KanjiPracticeState,
  action: KanjiPracticeAction,
): KanjiPracticeState {
  switch (action.type) {
    case "start":
      return action.questions.length
        ? { phase: "answering", questions: action.questions, index: 0, records: [] }
        : initialKanjiPractice;
    case "reset":
      return initialKanjiPractice;
    case "submit":
    case "giveUp": {
      const question = state.questions[state.index];
      const answer = action.type === "submit" ? action.answer : "";
      if (
        state.phase !== "answering" ||
        !question ||
        (action.type === "submit" && !answer.trim())
      ) {
        return state;
      }
      return {
        ...state,
        phase: "feedback",
        records: [
          ...state.records,
          {
            questionId: question.id,
            answer,
            correct: action.type === "submit" && isCorrectKanjiAnswer(question, answer),
          },
        ],
      };
    }
    case "next":
      if (state.phase !== "feedback") {
        return state;
      }
      return state.index + 1 === state.questions.length
        ? { ...state, phase: "result" }
        : { ...state, phase: "answering", index: state.index + 1 };
  }
}

export interface KanjiMistake {
  question: KanjiQuestion;
  answer: string;
}

export function getKanjiMistakes(state: KanjiPracticeState): KanjiMistake[] {
  return state.records.flatMap((record) => {
    const question = state.questions.find((item) => item.id === record.questionId);
    return !record.correct && question ? [{ question, answer: record.answer }] : [];
  });
}

// An empty answer is a "Không biết", never option 0 (Number("") is 0).
export function describeKanjiAnswer(question: KanjiQuestion, answer: string) {
  if (answer === "") {
    return "";
  }
  return question.kind === "reading" ? answer : (question.options[Number(answer)] ?? answer);
}

function sourceTag(vocabId: string) {
  return `${SOURCE_TAG_PREFIX}${vocabId}`;
}

// Words that still have no generated kanji question in the draft.
export function findWordsWithoutKanjiQuestions(content: DraftContent) {
  const covered = new Set(content.questions.flatMap((question) => question.tags));
  return extractKanjiWords(content.vocab).filter((word) => !covered.has(sourceTag(word.id)));
}

// Draft questions for the lesson's question bank: one typed reading and, when the lesson has
// other kanji words, one "pick the kanji" choice per word. They are ordinary choice/fill
// questions, so assignments, daily practice, the mistake book and reports use them as is.
export function buildKanjiQuestions(
  content: DraftContent,
  random: () => number = Math.random,
): DraftQuestion[] {
  const allWords = extractKanjiWords(content.vocab);
  const created: DraftQuestion[] = [];
  const nextId = () =>
    createItemId("question", { ...content, questions: [...content.questions, ...created] }, random);
  for (const word of findWordsWithoutKanjiQuestions(content)) {
    if (content.questions.length + created.length + 2 > MAX_QUESTIONS) {
      break;
    }
    const tags = [KANJI_TAG, sourceTag(word.id)];
    const explain = `${word.written} đọc là ${word.reading}: ${word.meaning}.`;
    created.push({
      id: nextId(),
      type: "fill",
      prompt: `Viết cách đọc bằng hiragana: ${word.written}`,
      explain,
      points: 1,
      tags,
      inputMode: "hiragana",
      kanjiStrict: false,
      answer: readingVariants(word.reading).map((variant) => variant.replace(AFFIX_MARKS, "")),
    });
    const choice = buildOptions(word, allWords, "written", random);
    if (choice) {
      created.push({
        id: nextId(),
        type: "choice",
        prompt: `Chọn chữ Hán của “${word.reading}” (${word.meaning})`,
        explain,
        points: 1,
        tags,
        options: choice.options,
        multiple: false,
        answer: [choice.answerIndex],
      });
    }
  }
  return created;
}
