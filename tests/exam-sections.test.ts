import assert from "node:assert/strict";
import { test } from "node:test";

import { parseAttemptDraft } from "@/lib/assignment";
import { baseExamTitle, isRetakeTitle, retakeTitle } from "@/lib/exam-library";
import {
  examStandingAt,
  finishSection,
  lockExamSections,
  openSectionIndex,
  scheduleExamSections,
} from "@/lib/exam-sections";
import { EXAM_CLOSE_GRACE_MS, planExamPacing } from "@/lib/jlpt";

import type { AttemptDraft, QuestionView } from "@/lib/assignment";
import type { JlptSection } from "@/lib/jlpt";

const STARTED = "2026-12-01T01:00:00.000Z";
const MINUTE = 60_000;
const at = (minutes: number) => new Date(Date.parse(STARTED) + minutes * MINUTE);
const iso = (minutes: number) => at(minutes).toISOString();

// A small N4 exam: questions 1–2 vocabulary, 3–4 grammar and reading, 5–6 listening.
const SECTIONS: JlptSection[] = [
  "vocabulary",
  "vocabulary",
  "grammarReading",
  "grammarReading",
  "listening",
  "listening",
];
const IDS = ["v1", "v2", "g1", "g2", "l1", "l2"];
const PACING = planExamPacing("N4", 115, SECTIONS, STARTED);

function draft(answers: Record<string, number>, finishedSections?: string[]): AttemptDraft {
  return {
    answers: Object.fromEntries(Object.entries(answers).map(([id, choice]) => [id, [choice]])),
    checked: [],
    listens: {},
    ...(finishedSections ? { finishedSections } : {}),
  };
}

function lock(stored: AttemptDraft, incoming: AttemptDraft, minutes: number) {
  return lockExamSections({
    pacing: PACING,
    startedAt: STARTED,
    questionIds: IDS,
    stored,
    incoming,
    now: at(minutes),
    graceMs: EXAM_CLOSE_GRACE_MS,
  });
}

test("an N4 exam runs its sections back to back with the real test's minutes", () => {
  assert.deepEqual(
    PACING.map((step) => step.minutes),
    [25, 55, 35],
  );
  const windows = scheduleExamSections(PACING, STARTED);
  assert.deepEqual(
    windows.map((window) => [window.startsAt, window.endsAt]),
    [
      [iso(0), iso(25)],
      [iso(25), iso(80)],
      [iso(80), iso(115)],
    ],
  );
  assert.equal(openSectionIndex(windows, at(10).getTime()), 0);
  assert.equal(openSectionIndex(windows, at(25).getTime()), 1);
  assert.equal(openSectionIndex(windows, at(115).getTime()), 3);
});

test("a section handed in early starts the next one at once with its full minutes", () => {
  const windows = scheduleExamSections(PACING, STARTED, [iso(15)]);
  assert.equal(windows[0].endsAt, iso(15));
  assert.deepEqual([windows[1].startsAt, windows[1].endsAt], [iso(15), iso(70)]);
  assert.equal(windows[2].endsAt, iso(105));
});

test("a finish time after the section's end changes nothing", () => {
  const windows = scheduleExamSections(PACING, STARTED, [iso(40)]);
  assert.equal(windows[0].endsAt, iso(25));
  assert.equal(windows[1].endsAt, iso(80));
});

test("finishing a later section fills in the end of a section that closed on time", () => {
  const windows = scheduleExamSections(PACING, STARTED);
  assert.deepEqual(finishSection(windows, [], 1, iso(60)), [iso(25), iso(60)]);
  assert.deepEqual(finishSection(windows, [iso(10)], 1, iso(30)), [iso(10), iso(30)]);
});

test("answers of an open section are saved; a section not yet open keeps its saved answers", () => {
  const kept = lock(draft({}), draft({ v1: 1, g1: 2, l1: 3 }), 10);
  assert.deepEqual(kept.answers, { v1: [1] });
});

test("a section whose time ran out keeps its saved answers after the grace minute", () => {
  const stored = draft({ v1: 1 });
  const withinGrace = lock(stored, draft({ v1: 2, g1: 1 }), 25.5);
  assert.deepEqual(withinGrace.answers, { v1: [2], g1: [1] });
  const afterGrace = lock(stored, draft({ v1: 2, v2: 3, g1: 1 }), 27);
  assert.deepEqual(afterGrace.answers, { v1: [1], g1: [1] });
});

test("handing a section in saves its last answers and opens the next one", () => {
  const finished = lock(draft({ v1: 1 }), draft({ v1: 1, v2: 2, g1: 3 }, [iso(12)]), 12);
  assert.deepEqual(finished.answers, { v1: [1], v2: [2], g1: [3] });
  assert.deepEqual(finished.finishedSections, [iso(12)]);
  // Once handed in, the section stays closed although its own minutes are not over.
  const later = lock(finished, draft({ v1: 4, v2: 2, g1: 3 }), 14);
  assert.deepEqual(later.answers, { v1: [1], v2: [2], g1: [3] });
  assert.deepEqual(later.finishedSections, [iso(12)]);
});

test("finish times cannot be rewritten or set in the future", () => {
  const stored = draft({}, [iso(12)]);
  const rewritten = lock(stored, draft({}, [iso(20)]), 14);
  assert.deepEqual(rewritten.finishedSections, [iso(12)]);
  const future = lock(draft({}), draft({}, [iso(20)]), 14);
  assert.deepEqual(future.finishedSections, [iso(14)]);
});

test("an exam without sections in order is saved as sent", () => {
  const incoming = draft({ v1: 1, l1: 2 });
  const result = lockExamSections({
    pacing: [],
    startedAt: STARTED,
    questionIds: IDS,
    stored: draft({}),
    incoming,
    now: at(200),
    graceMs: EXAM_CLOSE_GRACE_MS,
  });
  assert.equal(result, incoming);
});

test("drafts keep finish times only when there are some", () => {
  const views: QuestionView[] = IDS.map((id) => ({
    id,
    type: "choice",
    prompt: "?",
    points: 1,
    lang: "ja",
    options: ["a", "b", "c", "d"],
    multiple: false,
  }));
  const parse = (value: unknown) => parseAttemptDraft(views, value);
  assert.equal("finishedSections" in parse({ answers: {} }), false);
  assert.deepEqual(parse({ answers: {}, finishedSections: [iso(3)] }).finishedSections, [iso(3)]);
  assert.throws(() => parse({ answers: {}, finishedSections: ["soon"] }));
});

test("a retake is numbered after the exams of the same title", () => {
  const title = "Đề chính thức JLPT N4 (2018)";
  assert.equal(retakeTitle(title, [title]), `${title} — lần 2`);
  assert.equal(retakeTitle(`${title} — lần 2`, [title, `${title} — lần 2`]), `${title} — lần 3`);
  assert.equal(baseExamTitle(`${title} — lần 3`), title);
  assert.equal(isRetakeTitle(title), false);
  assert.equal(isRetakeTitle(`${title} — lần 2`), true);
});

test("the standing of an exam at a pause says the open section and the time left", () => {
  const stand = (minutes: number, finishedAt?: string[]) =>
    examStandingAt({
      pacing: PACING,
      startedAt: STARTED,
      finishedAt,
      limitMinutes: 115,
      at: at(minutes),
    });
  // 10 minutes in: section 1 (25 minutes) has 15 left; the exam has 105.
  assert.deepEqual(stand(10), {
    sectionIndex: 0,
    sectionLeftMs: 15 * MINUTE,
    totalLeftMs: 105 * MINUTE,
  });
  // 30 minutes in: section 2 opened at 25 and runs to 80; the exam has 85 left.
  assert.deepEqual(stand(30), {
    sectionIndex: 1,
    sectionLeftMs: 50 * MINUTE,
    totalLeftMs: 85 * MINUTE,
  });
  // Section 1 handed in at minute 12 drops its 13 spare minutes: section 2 runs 12 to 67 and
  // listening 67 to 102, so the exam ends at 102 and has 82 left at minute 20.
  assert.deepEqual(stand(20, [iso(12)]), {
    sectionIndex: 1,
    sectionLeftMs: 47 * MINUTE,
    totalLeftMs: 82 * MINUTE,
  });
  // In listening, the section's time is the exam's time left.
  assert.deepEqual(stand(100), {
    sectionIndex: 2,
    sectionLeftMs: 15 * MINUTE,
    totalLeftMs: 15 * MINUTE,
  });
  // Past the end nothing is left, and the last section stays the open one.
  assert.deepEqual(stand(200), { sectionIndex: 2, sectionLeftMs: 0, totalLeftMs: 0 });
  // An exam on a single clock has no section.
  assert.deepEqual(
    examStandingAt({ pacing: [], startedAt: STARTED, limitMinutes: 60, at: at(15) }),
    { sectionIndex: null, sectionLeftMs: null, totalLeftMs: 45 * MINUTE },
  );
});
