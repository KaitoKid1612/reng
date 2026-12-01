import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import { test } from "node:test";

import { parseAssignableQuestion } from "../lib/assignment";
import { describeExamTime } from "../lib/exam-print";
import { gradeQuestion } from "../lib/grading/grade";
import { countJlptSections, isOfficialTest, jlptExamMinutes, officialTestLevel } from "../lib/jlpt";
import { findJlptExamSet } from "../lib/jlpt-exam-sets";
import { findFuriganaProblems } from "../lib/lesson-draft";
import { lessonDraftSchema } from "../lib/lesson-schema";

// The real N5 test of 07/2024: its written part typed from the scan the owner supplied (keys Reng's
// own, the booklet has none) and its listening read from the script supplied (keys from the
// script). 1-based per もんだい as in the booklet.
const ANSWERS = {
  v: [
    [3, 4, 2, 3, 4, 1, 2],
    [3, 4, 1, 2, 4],
    [2, 4, 2, 3, 1, 1],
    [3, 1, 4],
  ],
  g: [[4, 3, 2, 4, 2, 3, 1, 1, 4], [1, 1, 2, 3], [3, 2, 4, 1], [1, 3], [4, 1], [1]],
  // The listening keys of the script supplied (正解).
  l: [
    [2, 1, 2, 2, 3, 3, 4],
    [1, 4, 4, 3, 2, 4],
    [1, 1, 2, 3, 1],
    [2, 3, 3, 2, 1, 3],
  ],
};

test("the N5 test of 07/2024 is whole, in order, with its keys", async () => {
  const lesson = lessonDraftSchema.parse(
    JSON.parse(await readFile("content/jlpt/tests/n5-2024-07.json", "utf8")),
  );
  const questions = lesson.content.questions;
  assert.deepEqual(findFuriganaProblems(questions), []);
  questions.forEach((question) => parseAssignableQuestion(question));
  const counts = countJlptSections(questions);
  assert.deepEqual(counts, { vocabulary: 21, grammarReading: 22, listening: 24 });
  assert.ok(isOfficialTest(questions));
  assert.equal(officialTestLevel(questions), "N5");
  // The test's own minutes: 20 + 40 + 30.
  assert.equal(jlptExamMinutes("N5", counts), 90);
  const printed = findJlptExamSet("n5-2024-07");
  assert.ok(printed);
  assert.ok(describeExamTime(printed).startsWith("90 phút"));
  const keys = questions.map((question) => {
    const parsed = parseAssignableQuestion(question);
    if (parsed.type !== "choice" && parsed.type !== "listen") {
      assert.fail(`${question.id} is ${parsed.type}`);
    }
    assert.equal(gradeQuestion(parsed, parsed.answer).isCorrect, true, question.id);
    const [key] = parsed.answer;
    assert.equal(typeof key, "number", question.id);
    return Number(key) + 1;
  });
  assert.deepEqual(keys, [...ANSWERS.v.flat(), ...ANSWERS.g.flat(), ...ANSWERS.l.flat()]);
  // Every clip ships with the web and every picture exists.
  for (const question of questions) {
    if (question.type === "listen") {
      assert.ok(question.audio, question.id);
      await stat(`public/audio/lessons/${question.audio}.mp3`);
    }
    if ("image" in question && question.image) {
      await stat(`public${question.image}`);
    }
  }
});
