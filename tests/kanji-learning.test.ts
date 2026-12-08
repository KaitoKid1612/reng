import assert from "node:assert/strict";
import { test } from "node:test";

import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";
import {
  createLearnQuiz,
  learnedRating,
  learningOrderOf,
  learnQuizReducer,
  pickKanjiBatch,
  startLearnQuiz,
} from "@/lib/kanji-learning";

const n5 = KANJI_LEVEL_DATA.n5;
const order = learningOrderOf(n5);
const fixedRandom = () => 0.42;

test("Kanji are learnt in the order of their groups, and a group keeps only its own", () => {
  assert.equal(order.length, n5.items.length);
  const groupOrder = order.map((item) => n5.groups.findIndex((group) => group.id === item.group));
  assert.deepEqual(
    groupOrder,
    [...groupOrder].sort((first, second) => first - second),
  );
  const group = n5.groups[1];
  assert.ok(learningOrderOf(n5, group.id).every((item) => item.group === group.id));
});

test("A batch skips learnt kanji, continues from a position and returns to skipped ones", () => {
  const first = pickKanjiBatch(order, new Set());
  assert.deepEqual(
    first.items.map((item) => item.kanji),
    order.slice(0, 5).map((item) => item.kanji),
  );
  assert.equal(first.nextFrom, 5);

  const learnt = new Set([order[0].kanji, order[2].kanji]);
  const skipping = pickKanjiBatch(order, learnt);
  assert.deepEqual(
    skipping.items.map((item) => item.kanji),
    [1, 3, 4, 5, 6].map((index) => order[index].kanji),
  );
  assert.equal(skipping.nextFrom, 7);

  // Everything after position 3 learnt: the batch comes back to the start.
  const rest = new Set(order.slice(3).map((item) => item.kanji));
  assert.deepEqual(
    pickKanjiBatch(order, rest, 3).items.map((item) => item.kanji),
    order.slice(0, 3).map((item) => item.kanji),
  );

  const last = pickKanjiBatch(order, new Set(), order.length - 2);
  assert.equal(last.items.length, 2);
  assert.equal(last.nextFrom, null);
  assert.equal(pickKanjiBatch(order, new Set(order.map((item) => item.kanji))).items.length, 0);
});

test("The quiz asks meaning, reading and character for each kanji of the batch", () => {
  const batch = order.slice(0, 5);
  const quiz = createLearnQuiz(batch, n5.items, fixedRandom);
  assert.equal(quiz.length, 15);
  assert.deepEqual(
    quiz.map((question) => question.kind),
    [...Array(5).fill("meaning"), ...Array(5).fill("reading"), ...Array(5).fill("glyph")],
  );
  for (const question of quiz) {
    const item = batch.find((entry) => entry.kanji === question.kanji);
    assert.ok(item);
    assert.equal(question.options.length, 4);
    assert.equal(new Set(question.options).size, 4);
    const answer = question.options[question.answerIndex];
    if (question.kind === "glyph") {
      assert.equal(answer, item.kanji);
    }
    if (question.kind === "meaning") {
      assert.equal(question.prompt, item.kanji);
      assert.ok(answer.endsWith(item.meaning));
    }
    if (question.kind === "reading") {
      const word = item.words.find((entry) => entry.written === question.prompt);
      assert.equal(answer, word?.reading);
    }
  }
});

test("The character question offers the kanji's look-alikes as wrong options", () => {
  const earth = n5.items.find((item) => item.kanji === "土");
  assert.ok(earth?.lookalikes);
  const [glyph] = createLearnQuiz([earth], n5.items, fixedRandom).filter(
    (question) => question.kind === "glyph",
  );
  for (const lookalike of earth.lookalikes) {
    assert.ok(glyph.options.includes(lookalike.kanji), lookalike.kanji);
  }
});

test("A missed question comes back three questions later and counts as a miss", () => {
  const quiz = createLearnQuiz(order.slice(0, 5), n5.items, fixedRandom);
  const [first] = quiz;
  const wrong = (first.answerIndex + 1) % first.options.length;
  let state = learnQuizReducer(startLearnQuiz(quiz), { type: "answer", index: wrong });
  // A second answer to the same question is ignored.
  state = learnQuizReducer(state, { type: "answer", index: first.answerIndex });
  assert.equal(state.misses[first.kanji], 1);
  state = learnQuizReducer(state, { type: "next" });
  assert.equal(state.queue.length, quiz.length);
  assert.equal(state.queue[3].id, first.id);

  state = learnQuizReducer(state, { type: "answer", index: state.queue[0].answerIndex });
  state = learnQuizReducer(state, { type: "next" });
  assert.equal(state.queue.length, quiz.length - 1);
  assert.equal(state.answeredCount, 2);
});

test("The first review rating follows the misses of the quiz", () => {
  assert.equal(learnedRating(0), 3);
  assert.equal(learnedRating(1), 2);
  assert.equal(learnedRating(3), 1);
});
