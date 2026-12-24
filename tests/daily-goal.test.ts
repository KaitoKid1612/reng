import assert from "node:assert/strict";
import { test } from "node:test";

import {
  countAnsweredQuestions,
  countAnsweredToday,
  DEFAULT_DAILY_GOAL,
  describeGoal,
  formatPracticeTally,
  parseDailyGoal,
  parsePracticeTally,
} from "@/lib/daily-goal";

test("the goal ring counts down to the goal and never looks full before it", () => {
  assert.deepEqual(describeGoal(12, 20), {
    percent: 60,
    isReached: false,
    message: "Còn 8 câu nữa là đạt.",
  });
  assert.equal(describeGoal(199, 200).percent, 99);
  assert.equal(describeGoal(0, 20).percent, 0);
  assert.match(describeGoal(0, 20).message, /đều được tính/);
  assert.deepEqual(describeGoal(20, 20), {
    percent: 100,
    isReached: true,
    message: "Đạt rồi, giỏi quá!",
  });
  assert.equal(describeGoal(26, 20).message, "Đạt rồi, còn làm thêm 6 câu nữa!");
});

test("a stored goal outside the choices falls back to the default", () => {
  assert.equal(parseDailyGoal("40"), 40);
  assert.equal(parseDailyGoal("15"), DEFAULT_DAILY_GOAL);
  assert.equal(parseDailyGoal(null), DEFAULT_DAILY_GOAL);
});

test("only answered questions of an attempt count towards the goal", () => {
  const answers = { a: "たべる", b: "  ", c: [], d: [1], e: [[0, 1]], f: null };
  assert.equal(countAnsweredQuestions({ answers, checked: [] }), 3);
  assert.equal(countAnsweredQuestions({ answers: {} }), 0);
  assert.equal(countAnsweredQuestions(null), 0);
  assert.equal(countAnsweredQuestions({ answers: "x" }), 0);
});

test("today's count adds the reviews of the day to the questions of the sets handed in", () => {
  const now = new Date("2026-12-24T20:00:00+07:00");
  const activity = [
    "2026-12-24T19:00:00+07:00", // a set of 10 questions, 8 answered
    "2026-12-24T18:00:00+07:00", // a card
    "2026-12-24T00:10:00+07:00", // a card just after midnight in Vietnam
    "2026-12-23T23:50:00+07:00", // yesterday
  ];
  assert.equal(countAnsweredToday(activity, [8], now), 10);
  assert.equal(countAnsweredToday(activity, [], now), 3);
  assert.equal(countAnsweredToday([], [], now), 0);
  // A set handed in between the two reads is counted without a negative number of reviews.
  assert.equal(countAnsweredToday([], [5], now), 5);
});

test("the browser's practice tally starts again each day", () => {
  const stored = formatPracticeTally({ day: "2026-12-24", count: 7 });
  assert.deepEqual(parsePracticeTally(stored, "2026-12-24"), { day: "2026-12-24", count: 7 });
  assert.deepEqual(parsePracticeTally(stored, "2026-12-25"), { day: "2026-12-25", count: 0 });
  assert.deepEqual(parsePracticeTally("junk", "2026-12-25"), { day: "2026-12-25", count: 0 });
});
