import assert from "node:assert/strict";
import { test } from "node:test";

import {
  findRegradedSubmissions,
  isTypedQuestion,
  toAcceptedVariant,
  withAcceptedVariants,
} from "../lib/answer-variants";
import { parseAssignableQuestion } from "../lib/assignment";
import { gradeQuestion } from "../lib/grading/grade";

const japanese = parseAssignableQuestion({
  id: "q-thanks",
  type: "fill",
  prompt: "Viết “cảm ơn” lịch sự.",
  inputMode: "hiragana",
  kanjiStrict: false,
  answer: ["ありがとうございます"],
  explain: "Cảm ơn lịch sự.",
  points: 2,
  tags: [],
});

test("an accepted answer regrades every equivalent answer under the question's own rules", () => {
  const rows = [
    { submission_id: "anna", raw: "ありがとう" },
    { submission_id: "binh", raw: " ありがとう。" },
    { submission_id: "chau", raw: "ありがと" },
    { submission_id: "dung", raw: [0] },
    { submission_id: "em", raw: null },
  ];
  assert.deepEqual(findRegradedSubmissions(japanese, "ありがとう", rows), ["anna", "binh"]);

  const chinese = parseAssignableQuestion({
    ...japanese,
    inputMode: "pinyin",
    answer: ["nǐ hǎo"],
    gradingProfile: "zh-exact-v1",
  });
  // Chinese answers keep tones and inner spacing: only the same writing counts.
  assert.deepEqual(
    findRegradedSubmissions(chinese, "nǐhǎo", [
      { submission_id: "a", raw: "nǐhǎo" },
      { submission_id: "b", raw: " nǐhǎo" },
      { submission_id: "c", raw: "nihao" },
      { submission_id: "d", raw: "nǐ  hǎo" },
    ]),
    ["a", "b"],
  );
  const vietnamese = parseAssignableQuestion({
    ...japanese,
    inputMode: "text",
    answer: ["cảm ơn"],
  });
  assert.deepEqual(
    findRegradedSubmissions(vietnamese, "Cám ơn", [{ submission_id: "a", raw: "cám ơn!" }]),
    ["a"],
  );
});

test("only typed answers can be accepted, and a kanji-strict question keeps needing kanji", () => {
  const strict = parseAssignableQuestion({
    ...japanese,
    inputMode: "japanese",
    kanjiStrict: true,
    answer: ["有難う"],
  });
  assert.throws(() => findRegradedSubmissions(strict, "ありがとう", []));
  assert.ok(isTypedQuestion({ type: "fill" }));
  assert.ok(isTypedQuestion({ type: "listen", responseType: "fill" }));
  assert.ok(!isTypedQuestion({ type: "listen", responseType: "choice" }));
  assert.ok(!isTypedQuestion({ type: "order" }));
  assert.equal(toAcceptedVariant("  ありがとう "), "ありがとう");
  assert.equal(toAcceptedVariant("   "), null);
  assert.equal(toAcceptedVariant([1]), null);
  assert.equal(toAcceptedVariant("あ".repeat(201)), null);
});

test("a mistake card of an older practice set takes answers accepted on a newer one", () => {
  const accepted = [
    { questionId: "q-thanks", prompt: japanese.prompt, variant: "ありがとう" },
    // Accepted for another wording of the question: a rewritten question does not inherit it.
    { questionId: "q-thanks", prompt: "Viết “cảm ơn”.", variant: "どうも" },
    { questionId: "q-other", prompt: japanese.prompt, variant: "すみません" },
    { questionId: "q-thanks", prompt: japanese.prompt, variant: "ありがとうございます" },
  ];
  const merged = parseAssignableQuestion(withAcceptedVariants(japanese, accepted));
  assert.ok(merged.type === "fill");
  assert.deepEqual(merged.answer, ["ありがとうございます", "ありがとう"]);
  assert.equal(gradeQuestion(merged, "ありがとう。").isCorrect, true);
  assert.equal(gradeQuestion(merged, "どうも").isCorrect, false);

  // Furigana added to a set already given does not make it another question.
  const readable = { ...japanese, prompt: "{丁寧|ていねい}に「Cảm ơn」" };
  assert.deepEqual(
    withAcceptedVariants(readable, [
      { questionId: "q-thanks", prompt: "丁寧に「Cảm ơn」", variant: "ありがとう" },
      { questionId: "q-thanks", prompt: readable.prompt, variant: "ありがとう" },
    ]),
    { ...readable, answer: ["ありがとうございます", "ありがとう"] },
  );

  const choice = {
    id: "q-thanks",
    type: "choice",
    prompt: japanese.prompt,
    options: ["a", "b"],
    answer: [0],
  };
  assert.equal(withAcceptedVariants(choice, accepted), choice, "only typed answers take variants");
  assert.equal(withAcceptedVariants(japanese, []), japanese);
});
