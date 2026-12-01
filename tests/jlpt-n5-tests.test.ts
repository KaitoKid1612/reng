import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { parseAssignableQuestion } from "../lib/assignment";
import { describeExamTime } from "../lib/exam-print";
import { gradeQuestion } from "../lib/grading/grade";
import { countJlptSections, isOfficialTest, jlptExamMinutes, officialTestLevel } from "../lib/jlpt";
import { findJlptExamSet } from "../lib/jlpt-exam-sets";
import { findFuriganaProblems } from "../lib/lesson-draft";
import { lessonDraftSchema } from "../lib/lesson-schema";

// The real N5 test of 07/2024: its written part, typed from the scan the owner supplied. The keys
// are Reng's own (the booklet has none), 1-based per もんだい as in the booklet.
const ANSWERS = {
  v: [
    [3, 4, 2, 3, 4, 1, 2],
    [3, 4, 1, 2, 4],
    [2, 4, 2, 3, 1, 1],
    [3, 1, 4],
  ],
  g: [[4, 3, 2, 4, 2, 3, 1, 1, 4], [1, 1, 2, 3], [3, 2, 4, 1], [1, 3], [4, 1], [1]],
};

test("the N5 test of 07/2024 is whole, in order, with its keys", async () => {
  const lesson = lessonDraftSchema.parse(
    JSON.parse(await readFile("content/jlpt/tests/n5-2024-07.json", "utf8")),
  );
  const questions = lesson.content.questions;
  assert.deepEqual(findFuriganaProblems(questions), []);
  questions.forEach((question) => parseAssignableQuestion(question));
  const counts = countJlptSections(questions);
  assert.deepEqual(counts, { vocabulary: 21, grammarReading: 22, listening: 0 });
  assert.ok(isOfficialTest(questions));
  assert.equal(officialTestLevel(questions), "N5");
  // The written part only: 20 + 40 minutes, no listening on the cover.
  assert.equal(jlptExamMinutes("N5", counts), 60);
  const printed = findJlptExamSet("n5-2024-07");
  assert.ok(printed);
  assert.ok(describeExamTime(printed).startsWith("60 phút"));
  const keys = questions.map((question) => {
    const parsed = parseAssignableQuestion(question);
    assert.equal(parsed.type, "choice", question.id);
    if (parsed.type !== "choice") {
      return 0;
    }
    assert.equal(gradeQuestion(parsed, parsed.answer).isCorrect, true, question.id);
    return parsed.answer[0] + 1;
  });
  assert.deepEqual(keys, [...ANSWERS.v.flat(), ...ANSWERS.g.flat()]);
});
