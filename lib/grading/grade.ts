import readingTable from "@/content/kanji/readings.json";
import { createReadingMatcher } from "@/lib/grading/kana-reading";
import { normalizeAnswer } from "@/lib/grading/normalize";
import { isBlankAnswer } from "@/lib/grading/raw-answer";

import type { GradingProfile } from "@/lib/language-profile";
import type { RawAnswer } from "@/lib/grading/raw-answer";
import type { LessonQuestion } from "@/lib/lesson-schema";

export interface QuestionResult {
  questionId: string;
  raw: RawAnswer | null;
  isCorrect: boolean;
  pointsEarned: number;
}

export interface AttemptGrade {
  results: QuestionResult[];
  score: number;
  maxScore: number;
}

function isIndexList(raw: RawAnswer): raw is number[] {
  return Array.isArray(raw) && raw.every((item) => typeof item === "number");
}

function isPairList(raw: RawAnswer): raw is [number, number][] {
  return Array.isArray(raw) && raw.every((item) => Array.isArray(item));
}

function isTokenList(raw: RawAnswer): raw is string[] {
  return Array.isArray(raw) && raw.every((item) => typeof item === "string");
}

function matchesChoice(accepted: readonly number[], raw: RawAnswer) {
  return (
    isIndexList(raw) &&
    raw.length === accepted.length &&
    new Set(raw).size === raw.length &&
    raw.every((index) => accepted.includes(index))
  );
}

const matchesReading = createReadingMatcher(readingTable);

// A Japanese answer declared in kanji also takes its reading typed in kana (行きます: いきます),
// since switching to a Japanese IME to pick kanji is slow; the feedback still shows the kanji.
function matchesText(
  accepted: readonly string[],
  raw: RawAnswer,
  profile: GradingProfile = "ja-default-v1",
) {
  if (typeof raw !== "string") {
    return false;
  }
  const normalized = normalizeAnswer(raw, profile);
  return (
    normalized !== "" &&
    accepted.some((answer) => {
      const key = normalizeAnswer(answer, profile);
      return key === normalized || (profile === "ja-default-v1" && matchesReading(key, normalized));
    })
  );
}

// The five Vietnamese tone marks as combining characters (huyền, sắc, ngã, hỏi, nặng).
const TONE_MARK = /[\u0300\u0301\u0303\u0309\u0323]/gu;

// Keyboards place a tone mark in the old or the new style ("hoà" or "hòa", "thuỷ" or "thủy").
// Each word keeps its one tone mark but at its end, so both styles compare equal; the vowel marks
// (â, ă, ơ…) and which tone it is still count.
function placeTonesCanonically(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{L}[\p{L}\p{M}]*/gu, (word) => {
      const tones = word.match(TONE_MARK) ?? [];
      return tones.length === 1 ? `${word.replace(TONE_MARK, "")}${tones[0]}` : word;
    })
    .normalize("NFC");
}

// Vietnamese free text ("text" input): letter case, spacing, punctuation and the tone mark's
// position do not change the answer, so "Thứ Hai." matches "thứ hai" and "hoà" matches "hòa".
// Japanese and Chinese keep their stricter profiles.
function normalizeFreeText(value: string) {
  return placeTonesCanonically(value.normalize("NFC").toLocaleLowerCase("vi")).replace(
    /[\s\p{P}]+/gu,
    "",
  );
}

// The form a typed answer is compared in, so screens can show accepted spellings that grade the
// same (a final 。, spacing, letter case in Vietnamese) only once.
export function typedAnswerKey(question: LessonQuestion, value: string) {
  return (question.type === "fill" || question.type === "dictation") &&
    question.inputMode === "text"
    ? normalizeFreeText(value)
    : normalizeAnswer(value, question.gradingProfile);
}

function matchesFreeText(accepted: readonly string[], raw: RawAnswer) {
  if (typeof raw !== "string") {
    return false;
  }
  const normalized = normalizeFreeText(raw);
  return normalized !== "" && accepted.some((answer) => normalizeFreeText(answer) === normalized);
}

function matchesPairs(accepted: readonly [number, number][], raw: RawAnswer) {
  return (
    isPairList(raw) &&
    raw.length === accepted.length &&
    accepted.every(([left, right]) =>
      raw.some(([rawLeft, rawRight]) => rawLeft === left && rawRight === right),
    )
  );
}

function matchesOrder(accepted: readonly string[], raw: RawAnswer) {
  return (
    isTokenList(raw) &&
    raw.length === accepted.length &&
    raw.every((id, position) => id === accepted[position])
  );
}

// One grader per question type; a new type adds a case without touching existing rules.
function isCorrectAnswer(question: LessonQuestion, raw: RawAnswer) {
  switch (question.type) {
    case "choice":
      return matchesChoice(question.answer, raw);
    case "fill":
      return question.inputMode === "text"
        ? matchesFreeText(question.answer, raw)
        : matchesText(question.answer, raw, question.gradingProfile);
    case "dictation":
      return question.inputMode === "text"
        ? matchesFreeText(question.answer, raw)
        : matchesText(question.answer, raw, question.gradingProfile);
    case "match":
      return matchesPairs(question.answer, raw);
    case "order":
      return matchesOrder(question.answer, raw);
    case "listen":
      return question.responseType === "choice"
        ? matchesChoice(
            question.answer.filter((item): item is number => typeof item === "number"),
            raw,
          )
        : matchesText(
            question.answer.filter((item): item is string => typeof item === "string"),
            raw,
            question.gradingProfile,
          );
  }
}

export function gradeQuestion(question: LessonQuestion, raw: RawAnswer | undefined) {
  const isCorrect = raw !== undefined && !isBlankAnswer(raw) && isCorrectAnswer(question, raw);
  return { isCorrect, pointsEarned: isCorrect ? question.points : 0 };
}

// The particles written with another kana than they sound: は (wa), へ (e), を (o).
const PARTICLE_SOUNDS: Readonly<Record<string, string>> = { は: "わ", へ: "え", を: "お" };
const PARTICLE_TYPING: Readonly<Record<string, string>> = {
  は: "は (gõ ha, đọc là wa)",
  へ: "へ (gõ he, đọc là e)",
  を: "を (gõ wo, đọc là o)",
};

/**
 * A Japanese typed answer that differs from an accepted one only by writing a particle as it
 * sounds (わ for は, え for へ, お for を). It stays wrong, as in the JLPT, but the learner is told
 * why: typing "wa" gives わ.
 */
export function describeParticleSlip(question: LessonQuestion, raw: RawAnswer | undefined) {
  const isTypedJapanese =
    (question.type === "fill" || question.type === "dictation") &&
    question.inputMode !== "text" &&
    question.gradingProfile !== "zh-exact-v1";
  if (!isTypedJapanese || typeof raw !== "string") {
    return null;
  }
  const given = [...normalizeAnswer(raw, question.gradingProfile)];
  for (const accepted of question.answer) {
    const expected = [...normalizeAnswer(accepted, question.gradingProfile)];
    if (expected.length !== given.length) {
      continue;
    }
    const slips = new Set<string>();
    const isSlipOnly = expected.every((character, index) => {
      if (character === given[index]) {
        return true;
      }
      slips.add(character);
      return PARTICLE_SOUNDS[character] === given[index];
    });
    if (isSlipOnly && slips.size > 0) {
      const particles = [...slips].map((particle) => PARTICLE_TYPING[particle]).join(", ");
      return `Trợ từ viết khác cách đọc: ${particles}.`;
    }
  }
  return null;
}

export function gradeAttempt(
  questions: readonly LessonQuestion[],
  answers: Readonly<Record<string, RawAnswer>>,
): AttemptGrade {
  const results = questions.map((question) => {
    const raw = answers[question.id];
    return { questionId: question.id, raw: raw ?? null, ...gradeQuestion(question, raw) };
  });
  const maxScore = questions.reduce((total, question) => total + question.points, 0);
  if (maxScore <= 0) {
    throw new Error("An attempt needs a positive maximum score.");
  }
  return {
    results,
    score: results.reduce((total, result) => total + result.pointsEarned, 0),
    maxScore,
  };
}

export function toPercent(score: number, maxScore: number) {
  return (score / maxScore) * 100;
}

// Vietnamese writes a decimal comma: 66,7% rather than 66.7%. CSV exports keep their own format.
const decimalFormat = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });

export function formatDecimal(value: number) {
  return decimalFormat.format(value);
}

export function formatPercent(value: number) {
  return `${formatDecimal(value)}%`;
}
