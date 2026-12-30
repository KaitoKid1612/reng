import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";

import { isMockExamLesson } from "@/lib/jlpt-exam-lessons";
import { wholeTestSets } from "@/lib/jlpt-exam-sets";

async function firstQuestions(folder: string) {
  const files = (await readdir(folder)).filter((file) => file.endsWith(".json")).sort();
  return Promise.all(
    files.map(async (file) => {
      const lesson = JSON.parse(await readFile(`${folder}/${file}`, "utf8"));
      return { file, question: lesson.content?.questions[0] ?? null };
    }),
  );
}

test("whole JLPT tests and Reng's exam banks are mock exams, review banks and lessons are not", async () => {
  for (const set of wholeTestSets()) {
    assert.equal(isMockExamLesson(set.questions[0]), true, set.id);
  }
  // The N4 daily bank can fill an exam too, but it is there for daily practice.
  const banks = await firstQuestions("content/review-banks");
  assert.deepEqual(
    banks.filter(({ question }) => isMockExamLesson(question)).map(({ file }) => file),
    [
      "n3-jlpt-mock-standard.json",
      "n4-jlpt-mock-advanced.json",
      "n4-jlpt-mock-standard.json",
      "n5-jlpt-mock.json",
    ],
  );
  const lessons = await firstQuestions("content/starters");
  assert.ok(lessons.length > 0);
  assert.deepEqual(
    lessons.filter(({ question }) => isMockExamLesson(question)).map(({ file }) => file),
    [],
  );
  // A lesson with slides only.
  assert.equal(isMockExamLesson(null), false);
});
