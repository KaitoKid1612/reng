import { estimateJlptScore, JLPT_SCORE_RULES } from "@/lib/jlpt";

import type { JlptEstimate, JlptLevel, JlptScoredItem, JlptScoreRule } from "@/lib/jlpt";

// A mock exam seen across the class: who handed it in, each learner's estimate, and per scored
// section the class average and how many learners are under its minimum. N3 scores reading apart,
// so a teacher sees at a glance that reading, not vocabulary, keeps three learners from passing.

export interface ClassExamAttempt {
  userId: string;
  items: readonly JlptScoredItem[];
}

export interface ClassExamInput {
  assignmentId: string;
  title: string;
  level: JlptLevel;
  attempts: readonly ClassExamAttempt[];
}

export interface ClassExamResult {
  userId: string;
  // Null when the exam lacks a scored section (a bank without audio).
  estimate: JlptEstimate | null;
}

export interface ClassExamLine {
  rule: JlptScoreRule;
  // Over the learners with an estimate; null when none has one.
  average: number | null;
  belowMinimum: number;
}

export interface ClassExamSummary {
  assignmentId: string;
  title: string;
  level: JlptLevel;
  results: ClassExamResult[];
  passing: number;
  lines: ClassExamLine[];
  averageTotal: number | null;
}

function averageOf(values: readonly number[]) {
  return values.length
    ? Math.round(values.reduce((total, value) => total + value, 0) / values.length)
    : null;
}

export function summarizeClassExam(exam: ClassExamInput): ClassExamSummary {
  const results = exam.attempts.map((attempt): ClassExamResult => ({
    userId: attempt.userId,
    estimate: estimateJlptScore(exam.level, attempt.items),
  }));
  const estimates = results.flatMap((result) => (result.estimate ? [result.estimate] : []));
  const lines = JLPT_SCORE_RULES[exam.level].map((rule, index): ClassExamLine => {
    const scores = estimates.map((estimate) => estimate.lines[index].score);
    return {
      rule,
      average: averageOf(scores),
      belowMinimum: estimates.filter((estimate) => !estimate.lines[index].isMet).length,
    };
  });
  return {
    assignmentId: exam.assignmentId,
    title: exam.title,
    level: exam.level,
    results,
    passing: estimates.filter((estimate) => estimate.isPassing).length,
    lines,
    averageTotal: averageOf(estimates.map((estimate) => estimate.total)),
  };
}

/** "Đọc hiểu 3 bạn, nghe hiểu 1 bạn", or null when nobody is under a minimum. */
export function describeBelowMinimum(lines: readonly ClassExamLine[]) {
  const below = lines.filter((line) => line.belowMinimum > 0);
  if (!below.length) {
    return null;
  }
  return below.map((line) => `${line.rule.phrase} ${line.belowMinimum} bạn`).join(", ");
}

/**
 * The learners in the order a teacher reads them: the lowest estimated total first, so whoever
 * needs help is on top; an attempt without an estimate follows, then those who have not handed in.
 */
export function orderClassExamRows<Member extends { userId: string }>(
  members: readonly Member[],
  results: readonly ClassExamResult[],
) {
  const byUser = new Map(results.map((result) => [result.userId, result]));
  const rank = (member: Member) => {
    const result = byUser.get(member.userId);
    if (!result) {
      return Infinity;
    }
    return result.estimate ? result.estimate.total : Number.MAX_SAFE_INTEGER;
  };
  return [...members]
    .sort((first, second) => rank(first) - rank(second))
    .map((member) => ({ member, result: byUser.get(member.userId) ?? null }));
}
