import assert from "node:assert/strict";
import { test } from "node:test";

import {
  countLiveChoices,
  liveCountOptions,
  pickLiveQuestions,
  rankLivePlayers,
  summarizeLiveMisses,
  toLiveQuestion,
} from "../lib/live-quiz";

import type { LessonQuestion } from "../lib/lesson-schema";

const choice = (id: string, extra: Partial<LessonQuestion> = {}) =>
  ({
    id,
    type: "choice",
    prompt: `{本|ほん}（　　）あります。${id}`,
    options: ["が", "を", "に", "で"],
    multiple: false,
    answer: [0],
    explain: "あります đi với が.",
    points: 1,
    tags: [],
    ...extra,
  }) as LessonQuestion;

test("only single-choice questions a phone answers in one tap go into a round", () => {
  assert.deepEqual(toLiveQuestion(choice("q1")), {
    id: "q1",
    prompt: "{本|ほん}（　　）あります。q1",
    options: ["が", "を", "に", "で"],
    answer: 0,
    explain: "あります đi với が.",
  });
  assert.equal(toLiveQuestion(choice("q2", { multiple: true, answer: [0, 1] } as never)), null);
  assert.equal(toLiveQuestion(choice("q3", { passage: "Đoạn văn dài." })), null);
  assert.equal(
    toLiveQuestion({
      id: "q4",
      type: "fill",
      prompt: "Điền",
      inputMode: "hiragana",
      kanjiStrict: false,
      answer: ["が"],
      explain: "",
      points: 1,
      tags: [],
    } as LessonQuestion),
    null,
  );
});

test("a round draws one question from each stretch of the lesson, in lesson order", () => {
  const questions = Array.from({ length: 20 }, (_, index) => choice(`q${index + 1}`));
  const picked = pickLiveQuestions(questions, 5, () => 0.99);
  assert.deepEqual(
    picked.map((question) => question.id),
    ["q4", "q8", "q12", "q16", "q20"],
  );
  assert.equal(pickLiveQuestions(questions.slice(0, 3), 10).length, 3);
  assert.equal(pickLiveQuestions([], 5).length, 0);
});

test("players rank by points, then right answers, and equal scores share a rank", () => {
  const players = ["An", "Bình", "Chi", "Dũng"].map((name, index) => ({
    userId: `u${index}`,
    name,
    joinedAt: "2026-11-18T05:00:00Z",
  }));
  const answers = [
    { userId: "u0", questionIndex: 0, choice: 0, isCorrect: true, points: 900 },
    { userId: "u1", questionIndex: 0, choice: 0, isCorrect: true, points: 700 },
    { userId: "u2", questionIndex: 0, choice: 0, isCorrect: true, points: 700 },
    { userId: "u3", questionIndex: 0, choice: 2, isCorrect: false, points: 0 },
  ];
  assert.deepEqual(
    rankLivePlayers(players, answers).map(({ name, rank, points }) => [name, rank, points]),
    [
      ["An", 1, 900],
      ["Bình", 2, 700],
      ["Chi", 2, 700],
      ["Dũng", 4, 0],
    ],
  );
  assert.deepEqual(countLiveChoices(answers, 0, 4), [3, 0, 1, 0]);
});

test("the round sizes on offer never repeat a number of questions", () => {
  const shown = (eligible: number) => liveCountOptions(eligible).map((option) => option.shown);
  assert.deepEqual(shown(3), [3]);
  assert.deepEqual(shown(5), [5]);
  assert.deepEqual(shown(8), [5, 8]);
  assert.deepEqual(shown(10), [5, 10]);
  assert.deepEqual(shown(12), [5, 10, 12]);
  assert.deepEqual(shown(40), [5, 10, 15]);
  // The button for "every question" still sends a size the API accepts.
  assert.deepEqual(
    liveCountOptions(8).map((option) => option.count),
    [5, 10],
  );
});

test("after a round the class sees the questions most players missed, worst first", () => {
  const questions = ["a", "b", "c", "d"].map((id) => ({
    id,
    prompt: `prompt ${id}`,
    options: ["が", "を", "に"],
    answer: 1,
    explain: "",
  }));
  // Question n is answered during minute n.
  const row = (userId: string, questionIndex: number, choice: number) => ({
    userId,
    questionIndex,
    choice,
    isCorrect: choice === 1,
    points: choice === 1 ? 500 : 0,
    answeredAt: `2026-12-08T09:0${questionIndex + 1}:10.000Z`,
  });
  const players = ["u1", "u2", "u3"].map((userId) => ({
    userId,
    joinedAt: "2026-12-08T09:00:00.000Z",
  }));
  const answers = [
    // Question 1: everyone right.
    row("u1", 0, 1),
    row("u2", 0, 1),
    row("u3", 0, 1),
    // Question 2: one wrong, one did not answer.
    row("u1", 1, 1),
    row("u2", 1, 2),
    // Question 3: everyone wrong, most picked に.
    row("u1", 2, 2),
    row("u2", 2, 2),
    row("u3", 2, 0),
    // Question 4 was never asked: the round finished early.
    row("u1", 3, 0),
  ];
  const misses = summarizeLiveMisses(questions, answers, players, 3);
  assert.deepEqual(
    misses.map(({ index, missed, answer, commonWrong }) => ({
      index,
      missed,
      answer,
      commonWrong,
    })),
    [
      { index: 2, missed: 3, answer: "を", commonWrong: "に" },
      { index: 1, missed: 2, answer: "を", commonWrong: "に" },
    ],
  );
  assert.deepEqual(summarizeLiveMisses(questions, answers, players, 0), []);
  assert.equal(summarizeLiveMisses(questions, answers, players, 3, { limit: 1 }).length, 1);

  // A player who joined during question 3 is not counted for the two before it, nor for
  // question 3 itself once its first answer came before they joined.
  const late = [...players, { userId: "u4", joinedAt: "2026-12-08T09:03:30.000Z" }];
  assert.deepEqual(
    summarizeLiveMisses(questions, answers, late, 3).map(({ index, missed, present }) => ({
      index,
      missed,
      present,
    })),
    [
      { index: 2, missed: 3, present: 3 },
      { index: 1, missed: 2, present: 3 },
    ],
  );
  // Answering counts a player in even when they joined after the first answer.
  const lateAnswer = [...answers, row("u4", 2, 1)];
  assert.deepEqual(
    summarizeLiveMisses(questions, lateAnswer, late, 3).map(({ index, missed, present }) => ({
      index,
      missed,
      present,
    })),
    [
      { index: 2, missed: 3, present: 4 },
      { index: 1, missed: 2, present: 3 },
    ],
  );
  // Finished while question 2 was still open: those who had not answered yet are not counted.
  assert.deepEqual(
    summarizeLiveMisses(questions, answers, players, 2, { lastCutShort: true }).map(
      ({ index, missed, present }) => ({ index, missed, present }),
    ),
    [{ index: 1, missed: 1, present: 2 }],
  );
});
