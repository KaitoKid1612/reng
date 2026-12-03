import assert from "node:assert/strict";
import { test } from "node:test";

import { summarizePausedExam } from "@/lib/exam-pause";
import { planExamPacing } from "@/lib/jlpt";

import type { JlptSection } from "@/lib/jlpt";

const STARTED = "2026-12-03T01:00:00.000Z";
const MINUTE = 60_000;
const at = (minutes: number) => new Date(Date.parse(STARTED) + minutes * MINUTE).toISOString();

// Questions 1–2 vocabulary, 3–4 grammar and reading, 5–7 listening (6 has no audio).
const SECTIONS: JlptSection[] = [
  "vocabulary",
  "vocabulary",
  "grammarReading",
  "grammarReading",
  "listening",
  "listening",
  "listening",
];
const ITEMS = SECTIONS.map((section, index) => ({
  id: `q${index + 1}`,
  type: section === "listening" ? "listen" : "choice",
  audio: section === "listening" && index !== 5 ? `hash${index + 1}` : null,
}));
const PACING = planExamPacing("N4", 115, SECTIONS, STARTED);

function summarize(pausedAtMinutes: number, listens: Record<string, number> = {}) {
  return summarizePausedExam({
    pacing: PACING,
    startedAt: STARTED,
    pausedAt: at(pausedAtMinutes),
    limitMinutes: 115,
    draft: { listens },
    items: ITEMS,
    answeredCount: 3,
  });
}

test("a pause in a reading section names the section and the time left, with no listening note", () => {
  const summary = summarize(40);
  assert.equal(summary.section?.index, 1);
  assert.equal(summary.section?.count, 3);
  assert.equal(summary.section?.section, "grammarReading");
  assert.equal(summary.section?.leftMs, 40 * MINUTE);
  assert.equal(summary.totalLeftMs, 75 * MINUTE);
  assert.equal(summary.answeredCount, 3);
  assert.equal(summary.questionCount, 7);
  assert.equal(summary.listening, null);
});

test("a pause in the listening section says where its run goes on", () => {
  // Nothing played yet: the run starts from the first clip.
  assert.deepEqual(summarize(85).listening, { nextPosition: 5, hasStarted: false });
  // Clip 5 heard: the run goes on from question 7, since 6 has no audio and never holds it back.
  assert.deepEqual(summarize(95, { q5: 1 }).listening, { nextPosition: 7, hasStarted: true });
  // A clip cut off by the pause is not counted as heard, so it plays again.
  assert.deepEqual(summarize(95, { q5: 0 }).listening, { nextPosition: 5, hasStarted: false });
  // Every clip heard: nothing is left to play.
  assert.deepEqual(summarize(100, { q5: 1, q7: 1 }).listening, {
    nextPosition: null,
    hasStarted: true,
  });
});
