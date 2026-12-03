import assert from "node:assert/strict";
import { test } from "node:test";

import { isPauseLockedAt, summarizePausedExam } from "@/lib/exam-pause";
import { planExamPacing } from "@/lib/jlpt";

import type { JlptSection } from "@/lib/jlpt";

const STARTED = "2026-12-03T01:00:00.000Z";
const MINUTE = 60_000;
const at = (minutes: number) => new Date(Date.parse(STARTED) + minutes * MINUTE).toISOString();

// Questions 1–2 vocabulary, 3–4 grammar and reading, 5–7 listening.
const SECTIONS: JlptSection[] = [
  "vocabulary",
  "vocabulary",
  "grammarReading",
  "grammarReading",
  "listening",
  "listening",
  "listening",
];
const PACING = planExamPacing("N4", 115, SECTIONS, STARTED);

const input = (pausedAtMinutes: number, finishedAt: string[] = []) => ({
  pacing: PACING,
  startedAt: STARTED,
  finishedAt,
  limitMinutes: 115,
  at: new Date(at(pausedAtMinutes)),
});

test("a pause in a reading section names the section and the time left", () => {
  const summary = summarizePausedExam({
    pacing: PACING,
    startedAt: STARTED,
    finishedAt: [],
    limitMinutes: 115,
    pausedAt: at(40),
    questionCount: SECTIONS.length,
    answeredCount: 3,
  });
  assert.equal(summary.section?.index, 1);
  assert.equal(summary.section?.count, 3);
  assert.equal(summary.section?.section, "grammarReading");
  assert.equal(summary.section?.leftMs, 40 * MINUTE);
  assert.equal(summary.totalLeftMs, 75 * MINUTE);
  assert.equal(summary.answeredCount, 3);
  assert.equal(summary.questionCount, 7);
});

test("the listening section cannot be paused, the sections before it can", () => {
  assert.equal(isPauseLockedAt(input(10)), false);
  assert.equal(isPauseLockedAt(input(40)), false);
  // The listening section opens at minute 80 (27 + 53 minutes) and its time runs to the end.
  assert.equal(isPauseLockedAt(input(80)), true);
  assert.equal(isPauseLockedAt(input(100)), true);
  // Reading handed in early opens listening at once.
  const handedIn = [at(10), at(20)];
  assert.equal(isPauseLockedAt(input(21, handedIn)), true);
  assert.equal(isPauseLockedAt(input(15, [at(10)])), false);
  // Once the exam's time is over nothing is open any more: the pause answers past_due instead.
  assert.equal(isPauseLockedAt(input(116)), false);
});

test("an exam on a single clock is never locked", () => {
  const oneClock = { ...input(60), pacing: [] };
  assert.equal(isPauseLockedAt(oneClock), false);
});
