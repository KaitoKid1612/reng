import assert from "node:assert/strict";
import { test } from "node:test";

import {
  applyAnswer,
  bestScoreKey,
  COMBO_FOR_DOUBLE,
  createChallengeQuestions,
  EMPTY_SCORE,
  TIME_BONUS_SECONDS,
  TIME_PENALTY_SECONDS,
} from "@/lib/kanji-challenge";
import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";

function sequence(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

test("A game deals 90 questions of the three kinds, even from a group of five", () => {
  const data = KANJI_LEVEL_DATA.n5;
  const level = createChallengeQuestions(data.items, data.items, sequence(3));
  assert.equal(level.length, 90);
  assert.deepEqual(
    new Set(level.map((question) => question.kind)),
    new Set(["meaning", "reading", "glyph"]),
  );
  for (const question of level) {
    assert.ok(question.answerIndex >= 0 && question.answerIndex < question.options.length);
    assert.equal(new Set(question.options).size, question.options.length, question.id);
  }
  const body = data.items.filter((item) => item.group === "body");
  const group = createChallengeQuestions(body, data.items, sequence(4));
  assert.equal(group.length, 90);
  assert.ok(group.every((question) => body.some((item) => item.kanji === question.kanji)));
  assert.deepEqual(createChallengeQuestions([], data.items), []);
});

test("Right answers add a point and time, five in a row double them; a wrong one costs time", () => {
  let score = EMPTY_SCORE;
  const added: number[] = [];
  for (let index = 0; index < COMBO_FOR_DOUBLE + 1; index++) {
    const result = applyAnswer(score, "日", true);
    score = result.score;
    added.push(result.seconds);
  }
  assert.deepEqual(added, Array(COMBO_FOR_DOUBLE + 1).fill(TIME_BONUS_SECONDS));
  // 1 + 1 + 1 + 1, then 2 + 2 from the fifth right answer in a row.
  assert.equal(score.points, 8);
  assert.equal(score.bestCombo, 6);
  const wrong = applyAnswer(score, "月", false);
  assert.equal(wrong.seconds, -TIME_PENALTY_SECONDS);
  assert.deepEqual(wrong.score, {
    points: 8,
    right: 6,
    wrong: 1,
    combo: 0,
    bestCombo: 6,
    missed: ["月"],
  });
  assert.deepEqual(applyAnswer(wrong.score, "月", false).score.missed, ["月"]);
});

test("Best scores are kept per level and per group", () => {
  assert.equal(bestScoreKey("n4"), "reng:kanji-challenge:n4");
  assert.equal(bestScoreKey("n4", "body"), "reng:kanji-challenge:n4:body");
});
