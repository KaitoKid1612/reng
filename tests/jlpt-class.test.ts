import assert from "node:assert/strict";
import { test } from "node:test";

import { describeBelowMinimum, orderClassExamRows, summarizeClassExam } from "../lib/jlpt-class";

import type { JlptSection } from "../lib/jlpt";
import type { JlptScoreSection } from "../lib/jlpt-parts";

function answers(section: JlptSection, scoring: JlptScoreSection, total: number, correct: number) {
  return Array.from({ length: total }, (_, index) => ({
    section,
    scoring,
    isCorrect: index < correct,
    pointsEarned: index < correct ? 1 : 0,
    points: 1,
  }));
}

// An N3 attempt of 20 language, 20 reading and 20 listening questions.
function n3Attempt(userId: string, language: number, reading: number, listening: number) {
  return {
    userId,
    items: [
      ...answers("vocabulary", "language", 20, language),
      ...answers("grammarReading", "reading", 20, reading),
      ...answers("listening", "listening", 20, listening),
    ],
  };
}

const N3_EXAM = {
  assignmentId: "exam",
  title: "Thi thử N3 — tháng 6",
  level: "N3" as const,
  attempts: [
    // 60 + 15 + 45 = 120, reading under 19: not passing.
    n3Attempt("an", 20, 5, 15),
    // 45 + 45 + 45 = 135: passing.
    n3Attempt("binh", 15, 15, 15),
    // 30 + 15 + 18 = 63: reading and listening under 19.
    n3Attempt("chi", 10, 5, 6),
  ],
};

test("a class N3 exam counts learners passing and under each section's minimum", () => {
  const summary = summarizeClassExam(N3_EXAM);
  assert.equal(summary.passing, 1);
  assert.deepEqual(
    summary.results.map((result) => result.estimate?.total ?? null),
    [120, 135, 63],
  );
  assert.deepEqual(
    summary.lines.map((line) => [line.rule.key, line.average, line.belowMinimum]),
    [
      ["language", 45, 0],
      ["reading", 25, 2],
      ["listening", 36, 1],
    ],
  );
  assert.equal(summary.averageTotal, 106);
  assert.equal(describeBelowMinimum(summary.lines), "đọc hiểu 2 bạn, nghe hiểu 1 bạn");
});

test("an exam without listening has no estimate and no class average", () => {
  const summary = summarizeClassExam({
    assignmentId: "n4",
    title: "Ôn N4 không có câu nghe",
    level: "N4",
    attempts: [
      { userId: "an", items: answers("vocabulary", "language", 10, 8) },
      { userId: "binh", items: answers("vocabulary", "language", 10, 4) },
    ],
  });
  assert.deepEqual(
    summary.results.map((result) => result.estimate),
    [null, null],
  );
  assert.equal(summary.passing, 0);
  assert.equal(summary.averageTotal, null);
  assert.deepEqual(
    summary.lines.map((line) => [line.rule.key, line.average, line.belowMinimum]),
    [
      ["language", null, 0],
      ["listening", null, 0],
    ],
  );
  assert.equal(describeBelowMinimum(summary.lines), null);
});

test("the table lists the weakest learner first, then attempts without an estimate, then the rest", () => {
  const summary = summarizeClassExam({
    ...N3_EXAM,
    attempts: [...N3_EXAM.attempts, { userId: "dung", items: [] }],
  });
  const members = ["an", "binh", "chi", "dung", "em"].map((userId) => ({ userId }));
  assert.deepEqual(
    orderClassExamRows(members, summary.results).map((row) => [
      row.member.userId,
      row.result?.estimate?.total ?? null,
      row.result !== null,
    ]),
    [
      ["chi", 63, true],
      ["an", 120, true],
      ["binh", 135, true],
      ["dung", null, true],
      ["em", null, false],
    ],
  );
});
