import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import {
  DAILY_PRACTICE_HISTORY_DAYS,
  daysBefore,
  n3UnitTags,
  questionsForOpenN3Units,
  selectDailyQuestionsWithListeningQuota,
} from "@/lib/daily-practice";
import { describeExamSource } from "@/lib/exam-library";
import { jlptPartOf } from "@/lib/jlpt-parts";
import { parseReviewBank } from "@/lib/review-bank";

const UNITS = ["01", "02", "03", "04", "05"];

async function readContent(path: string) {
  return JSON.parse(await readFile(path, "utf8"));
}

async function loadBank() {
  return parseReviewBank(
    await readContent("content/review-banks/n3-daily-units-1-5.json"),
    "ja-JP",
  );
}

test("the N3 daily bank keeps each unit's own questions as they are and adds 60 new ones", async () => {
  const { questions } = (await loadBank()).content;
  assert.equal(new Set(questions.map((question) => question.id)).size, questions.length);
  const raw = (await readContent("content/review-banks/n3-daily-units-1-5.json")).content.questions;
  for (const unit of UNITS) {
    const own = (await readContent(`content/starters/n3-unit-${unit}.json`)).content.questions;
    const inBank = raw.filter((question: { tags: string[] }) =>
      question.tags.includes(`n3-unit-${unit}`),
    );
    const isNew = (question: { id: string }) => question.id.startsWith(`n3-d-u${unit}-`);
    // A correction in the unit's lesson must reach its copy here too.
    assert.deepEqual(
      inBank.filter((question: { id: string }) => !isNew(question)),
      own,
      `unit ${unit}`,
    );
    const added = inBank.filter(isNew);
    assert.equal(added.length, 60, `unit ${unit}`);
    const positions = [0, 0, 0, 0];
    for (const question of added) {
      positions[question.answer[0]] += 1;
    }
    assert.ok(Math.max(...positions) - Math.min(...positions) <= 6, `unit ${unit}: ${positions}`);
  }
  for (const question of questions) {
    assert.equal(n3UnitTags(question.tags).length, 1, question.id);
    assert.ok(jlptPartOf(question), `${question.id} names its part`);
    if (question.type === "listen") {
      assert.ok(existsSync(`public/audio/lessons/${question.audio}.mp3`), question.id);
    }
  }
});

test("the N3 daily bank is no exam source and repeats no question of the N3 exams", async () => {
  const { questions } = (await loadBank()).content;
  const candidates = questions.map((question) => ({
    id: question.id,
    type: question.type,
    tags: question.tags,
    passage: ("passage" in question && question.passage) || null,
  }));
  assert.equal(describeExamSource("bank", "", candidates), null);
  const exams = await readContent("content/review-banks/n3-jlpt-mock-standard.json");
  const examTexts = new Set(
    exams.content.questions.map((question: { prompt: string; passage?: string }) =>
      [question.passage ?? "", question.prompt].join("\n"),
    ),
  );
  const added = questions.filter(
    (question) => question.id.startsWith("n3-d-") && question.prompt.length > 8,
  );
  assert.deepEqual(
    added
      .filter((question) =>
        examTexts.has(
          [("passage" in question && question.passage) || "", question.prompt].join("\n"),
        ),
      )
      .map((question) => question.id),
    [],
  );
});

test("20 questions a day mostly bring something new through the first five weeks", async () => {
  const { questions } = (await loadBank()).content;
  const seen = new Set<string>();
  const uses: { questionId: string; practiceDate: string }[] = [];
  const freshPerWeek = [0, 0, 0, 0, 0];
  for (let day = 0; day < 35; day += 1) {
    const practiceDate = daysBefore("2027-02-07", 34 - day);
    const week = Math.floor(day / 7);
    const open = new Set(UNITS.slice(0, week + 1).map((unit) => `n3-unit-${unit}`));
    const since = daysBefore(practiceDate, DAILY_PRACTICE_HISTORY_DAYS);
    const ids = selectDailyQuestionsWithListeningQuota(
      questionsForOpenN3Units(questions, open).map((question) => ({
        id: question.id,
        type: question.type,
        tags: question.tags,
        group: "passage" in question ? question.passage : undefined,
      })),
      uses.filter((use) => use.practiceDate >= since),
      20,
      `class:${practiceDate}`,
      null,
    );
    assert.equal(ids.length, 20, practiceDate);
    freshPerWeek[week] += ids.filter((id) => !seen.has(id)).length;
    for (const questionId of ids) {
      seen.add(questionId);
      uses.push({ questionId, practiceDate });
    }
  }
  // One unit alone gives about 50 new questions a week.
  assert.ok(
    freshPerWeek.every((count) => count >= 60),
    freshPerWeek.join(", "),
  );
});
