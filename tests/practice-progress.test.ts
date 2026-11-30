import assert from "node:assert/strict";
import { test } from "node:test";

import {
  correctStreakAt,
  describeScoreChange,
  pointsToPass,
  summarizePracticeResult,
  tallyChecked,
} from "@/lib/practice-progress";

const right = { isChecked: true, isCorrect: true };
const wrong = { isChecked: true, isCorrect: false };
const open = { isChecked: false, isCorrect: false };

test("a streak counts right answers in a row back from the question", () => {
  const answers = [right, wrong, right, right, right, open, right];
  assert.equal(correctStreakAt(answers, 4), 3);
  assert.equal(correctStreakAt(answers, 1), 0);
  // A question not checked yet breaks the run.
  assert.equal(correctStreakAt(answers, 6), 1);
  assert.deepEqual(tallyChecked(answers), { checked: 6, correct: 5 });
});

test("the pass mark rounds up like the grader", () => {
  assert.equal(pointsToPass(70, 7), 5);
  assert.equal(pointsToPass(70, 10), 7);
  assert.equal(pointsToPass(0, 10), 0);
});

test("a result reads as praise or as the points still missing", () => {
  const attempt = (score: number, passed: boolean) => ({
    attemptNo: 2,
    score,
    maxScore: 7,
    passed,
  });
  assert.equal(summarizePracticeResult(attempt(7, true), 70, null).tone, "perfect");
  assert.equal(summarizePracticeResult(attempt(5, true), 70, null).headline, "Đạt rồi!");
  const close = summarizePracticeResult(attempt(4, false), 70, null);
  assert.deepEqual([close.tone, close.headline], ["close", "Còn 1 điểm nữa là đạt"]);
  assert.equal(summarizePracticeResult(attempt(1, false), 70, null).tone, "far");
  // Graded under a higher pass score that the teacher lowered since: no negative gap.
  assert.equal(summarizePracticeResult(attempt(5, false), 70, null).headline, "Chưa đạt");
});

test("a result is compared with the attempt before it on the same set", () => {
  const latest = { attemptNo: 2, score: 5, maxScore: 7, passed: true };
  assert.equal(
    summarizePracticeResult(latest, 70, { attemptNo: 1, score: 2, maxScore: 7 }).change,
    3,
  );
  // An edited set has another maximum, so the scores do not compare.
  assert.equal(
    summarizePracticeResult(latest, 70, { attemptNo: 1, score: 2, maxScore: 8 }).change,
    null,
  );
  assert.equal(describeScoreChange(3, "lượt 1"), "Tăng 3 điểm so với lượt 1");
  assert.equal(describeScoreChange(-2, "lượt 1"), "Giảm 2 điểm so với lượt 1");
  assert.equal(describeScoreChange(0, "lượt 1"), "Bằng lượt 1");
});
