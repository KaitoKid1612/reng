import type { JlptLevel, JlptSection } from "@/lib/jlpt";

// The mondai (もんだい) of the JLPT N5–N3 test in booklet order. A bank question names its part
// with the part's tag (kanji-reading, usage…); an N5/N4 listening question may keep the section:1
// to section:4 tag of the listening sets instead. The official guideline (n4_revised.pdf, 2022)
// lists the parts but no longer prints counts; the N5/N4 counts below are the ones in use since
// the shorter test of December 2020. The N3 counts are those of the test's specification since
// 2010 (102 questions); check them against an official N3 workbook once one is in content/jlpt.

/** The scored sections of a JLPT result: N3 scores reading apart, N5/N4 within language. */
export type JlptScoreSection = "language" | "reading" | "listening";

export interface JlptPart {
  tag: string;
  label: string;
  section: JlptSection;
  scoring: JlptScoreSection;
}

export const JLPT_PARTS: readonly JlptPart[] = [
  { tag: "kanji-reading", label: "漢字読み", section: "vocabulary", scoring: "language" },
  { tag: "orthography", label: "表記", section: "vocabulary", scoring: "language" },
  { tag: "contextual", label: "文脈規定", section: "vocabulary", scoring: "language" },
  { tag: "paraphrase", label: "言い換え類義", section: "vocabulary", scoring: "language" },
  { tag: "usage", label: "用法", section: "vocabulary", scoring: "language" },
  { tag: "grammar-form", label: "文法形式の判断", section: "grammarReading", scoring: "language" },
  { tag: "composition", label: "文の組み立て", section: "grammarReading", scoring: "language" },
  { tag: "text-grammar", label: "文章の文法", section: "grammarReading", scoring: "language" },
  {
    tag: "short-reading",
    label: "内容理解（短文）",
    section: "grammarReading",
    scoring: "reading",
  },
  { tag: "mid-reading", label: "内容理解（中文）", section: "grammarReading", scoring: "reading" },
  { tag: "long-reading", label: "内容理解（長文）", section: "grammarReading", scoring: "reading" },
  { tag: "info-search", label: "情報検索", section: "grammarReading", scoring: "reading" },
  { tag: "listening-task", label: "課題理解", section: "listening", scoring: "listening" },
  { tag: "listening-point", label: "ポイント理解", section: "listening", scoring: "listening" },
  { tag: "listening-summary", label: "概要理解", section: "listening", scoring: "listening" },
  { tag: "listening-utterance", label: "発話表現", section: "listening", scoring: "listening" },
  { tag: "listening-response", label: "即時応答", section: "listening", scoring: "listening" },
];

// Questions per part in one real test; N5 has no 用法, only N3 has 長文 and 概要理解.
const PART_COUNTS: Record<JlptLevel, readonly number[]> = {
  N5: [7, 5, 6, 3, 0, 9, 4, 4, 2, 2, 0, 1, 7, 6, 0, 5, 6],
  N4: [7, 5, 8, 4, 4, 13, 4, 4, 3, 3, 0, 2, 8, 7, 0, 5, 8],
  N3: [8, 6, 11, 5, 5, 13, 5, 5, 4, 6, 4, 2, 6, 6, 3, 4, 9],
};

/** Every part of a real test with its question count, in test order (N3 102, N4 85, N5 67). */
export function jlptTestParts(level: JlptLevel): JlptDailyPart[] {
  return JLPT_PARTS.map((part, index) => ({ part, count: PART_COUNTS[level][index] })).filter(
    (item) => item.count > 0,
  );
}

/** Questions of one section in a real test (N4 vocabulary 28, grammar and reading 29). */
export function jlptSectionQuestionCount(level: JlptLevel, section: JlptSection) {
  return JLPT_PARTS.reduce(
    (total, part, index) => total + (part.section === section ? PART_COUNTS[level][index] : 0),
    0,
  );
}

export const DAILY_FORMATS = ["balanced", "jlpt-n3", "jlpt-n4", "jlpt-n5"] as const;
export type DailyFormat = (typeof DAILY_FORMATS)[number];

export const DAILY_FORMAT_LABELS: Record<DailyFormat, string> = {
  balanced: "Theo tỉ lệ các dạng câu trong bài nguồn",
  "jlpt-n3": "Theo cấu trúc đề JLPT N3",
  "jlpt-n4": "Theo cấu trúc đề JLPT N4",
  "jlpt-n5": "Theo cấu trúc đề JLPT N5",
};

const DAILY_FORMAT_LEVELS: Record<DailyFormat, JlptLevel | null> = {
  balanced: null,
  "jlpt-n3": "N3",
  "jlpt-n4": "N4",
  "jlpt-n5": "N5",
};

export function dailyFormatLevel(format: DailyFormat): JlptLevel | null {
  return DAILY_FORMAT_LEVELS[format];
}

// A full daily set: every language and reading question of one test plus this many listening.
export const JLPT_DAILY_LISTENING = 10;

const LISTENING_SECTION_TAG = /^section:([1-4])$/;
// The listening sets number the N5/N4 parts; an N3 question names its part by tag, since N3
// puts 概要理解 third and its section numbers would mean other parts.
const LISTENING_SECTION_PARTS = [
  "listening-task",
  "listening-point",
  "listening-utterance",
  "listening-response",
];

interface JlptPartQuestion {
  type: string;
  tags: readonly string[];
}

/** The part of a bank question, or null for a question written in no exam format. */
export function jlptPartOf(question: JlptPartQuestion): JlptPart | null {
  const tags = question.tags.map((tag) => tag.trim().toLowerCase());
  const isListening = question.type === "listen";
  const named = JLPT_PARTS.find(
    (part) => (part.section === "listening") === isListening && tags.includes(part.tag),
  );
  if (named || !isListening) {
    return named ?? null;
  }
  for (const tag of tags) {
    const section = LISTENING_SECTION_TAG.exec(tag);
    if (section) {
      const partTag = LISTENING_SECTION_PARTS[Number(section[1]) - 1];
      return JLPT_PARTS.find((part) => part.tag === partTag) ?? null;
    }
  }
  return null;
}

// In the real test the choices of 概要理解, 発話表現 and 即時応答 are only spoken: the booklet prints
// "1 2 3" at most, never the replies.
const SPOKEN_CHOICE_PARTS = new Set([
  "listening-summary",
  "listening-utterance",
  "listening-response",
]);
const CHOICE_NUMBER = /^[1-4]$/u;

/**
 * Whether a bank question can sit in a mock exam as the real test asks it. A 発話表現 or 即時応答
 * question that prints its replies (written for daily practice, 30/11/2026: ten N4 questions
 * whose audio speaks only the prompt) is easier than the test and stays out of exams.
 */
export function asksLikeJlptTest(
  question: JlptPartQuestion & {
    options?: readonly string[];
    prompt?: string;
    transcript?: string | null;
  },
) {
  // A mock exam leaves a listening question to its clip, as the real booklet does (01/12/2026);
  // one whose clip never says what the prompt asks cannot sit in an exam.
  const printed = question.prompt ? printedListeningQuestion(question.prompt) : null;
  if (
    question.type === "listen" &&
    printed &&
    !printsOnlyInstruction(printed) &&
    !isListeningPromptSpoken(question)
  ) {
    return false;
  }
  const part = jlptPartOf(question);
  if (!part || !SPOKEN_CHOICE_PARTS.has(part.tag) || !question.options) {
    return true;
  }
  return question.options.every((option) => CHOICE_NUMBER.test(option.trim()));
}

// A Reng listening prompt prints its part and the question ("課題理解｜女の人はいくら払いますか。");
// the real booklet prints neither: the clip says the question.
const LISTENING_PART_LABEL = /^(課題理解|ポイント理解|概要理解|発話表現|即時応答)｜/u;
const RUBY = /\{([^|}]+)\|[^}]+\}/gu;

function spokenText(text: string) {
  return text.replace(RUBY, "$1").replace(/[\s　]+/gu, "");
}

/** The part label and the question a Reng listening prompt prints, or null for any other. */
export function printedListeningQuestion(prompt: string) {
  const trimmed = prompt.trim();
  const match = LISTENING_PART_LABEL.exec(trimmed);
  return match ? { part: match[1], text: trimmed.slice(match[0].length).trim() } : null;
}

const ANSWER_INSTRUCTION = /(?:選|えら)んでください。?$/u;

// Every 発話表現 asks the same thing (何と言いますか), so the N3 prompts print only how to answer and
// leave the situation and the question to the clip. In the other parts the question differs each
// time, and an instruction alone would not ask it.
function printsOnlyInstruction(printed: { part: string; text: string }) {
  return printed.part === "発話表現" && ANSWER_INSTRUCTION.test(spokenText(printed.text));
}

/**
 * Whether the clip says what the prompt prints, so an exam can leave the question to the audio.
 * 即時応答 prints only a general instruction, which the exam's own instruction replaces.
 */
export function isListeningPromptSpoken(question: { prompt?: string; transcript?: string | null }) {
  const printed = question.prompt ? printedListeningQuestion(question.prompt) : null;
  if (!printed) {
    return false;
  }
  if (printed.part === "即時応答") {
    return true;
  }
  const asked = spokenText(printed.text).replace(/[。？?]$/u, "");
  return asked.length > 0 && spokenText(question.transcript ?? "").includes(asked.slice(0, 12));
}

function sum(values: readonly number[]) {
  return values.reduce((total, value) => total + value, 0);
}

// Largest remainder; ties keep part order, so the earlier mondai gets the extra question.
function scaleCounts(weights: readonly number[], total: number) {
  const weightSum = sum(weights);
  const exact = weights.map((weight) => (weightSum ? (weight / weightSum) * total : 0));
  const counts = exact.map(Math.floor);
  const order = exact
    .map((value, index) => ({ index, rest: value - Math.floor(value) }))
    .filter((item) => weights[item.index] > 0)
    .sort((first, second) => second.rest - first.rest);
  let left = total - sum(counts);
  for (const item of order) {
    if (left <= 0) {
      break;
    }
    counts[item.index] += 1;
    left -= 1;
  }
  return counts;
}

export interface JlptDailyPart {
  part: JlptPart;
  count: number;
}

/** The size of a daily set with every language and reading question of one test. */
export function jlptFullDailySize(level: JlptLevel) {
  const counts = PART_COUNTS[level];
  const language = sum(counts.filter((_, index) => JLPT_PARTS[index].section !== "listening"));
  return language + JLPT_DAILY_LISTENING;
}

/**
 * How many questions of each part a daily set of this size takes, in test order. The listening
 * count is the class's choice (null keeps the test's share of listening); the rest goes to the
 * language and reading parts in the test's proportions.
 */
export function planJlptDailyParts(
  level: JlptLevel,
  size: number,
  listeningCount: number | null,
): JlptDailyPart[] {
  const counts = PART_COUNTS[level];
  const isListening = JLPT_PARTS.map((part) => part.section === "listening");
  const listeningWeights = counts.map((count, index) => (isListening[index] ? count : 0));
  const languageWeights = counts.map((count, index) => (isListening[index] ? 0 : count));
  const listeningShare = Math.round((size * sum(listeningWeights)) / sum(counts));
  const listening = Math.min(size, listeningCount ?? listeningShare);
  const languageCounts = scaleCounts(languageWeights, size - listening);
  const listeningCounts = scaleCounts(listeningWeights, listening);
  return JLPT_PARTS.map((part, index) => ({
    part,
    count: isListening[index] ? listeningCounts[index] : languageCounts[index],
  })).filter((item) => counts[JLPT_PARTS.indexOf(item.part)] > 0);
}

export interface JlptDailyCoverage extends JlptDailyPart {
  available: number;
}

/** Each part's daily count beside the questions the bank has for it, for the class page. */
export function describeJlptDailyCoverage(
  level: JlptLevel,
  size: number,
  listeningCount: number | null,
  questions: readonly JlptPartQuestion[],
): JlptDailyCoverage[] {
  const available = new Map<string, number>();
  for (const question of questions) {
    const part = jlptPartOf(question);
    if (part) {
      available.set(part.tag, (available.get(part.tag) ?? 0) + 1);
    }
  }
  return planJlptDailyParts(level, size, listeningCount).map((item) => ({
    ...item,
    available: available.get(item.part.tag) ?? 0,
  }));
}
