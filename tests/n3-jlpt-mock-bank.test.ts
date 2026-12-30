import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { describeExamSource, describeFixedExamSources, examTitleFor } from "@/lib/exam-library";
import { composeJlptExam } from "@/lib/jlpt";
import { fixedRengExamSets } from "@/lib/jlpt-exam-sets";
import { asksLikeJlptTest, jlptPartOf } from "@/lib/jlpt-parts";
import { questionSchema } from "@/lib/lesson-schema";

interface BankQuestion {
  id: string;
  type: string;
  tags: string[];
  passage?: string;
  audio?: string;
  transcript?: string;
  options: string[];
  answer: number[];
}

async function loadQuestions(path: string): Promise<BankQuestion[]> {
  return JSON.parse(await readFile(path, "utf8")).content.questions;
}

const candidates = (bank: BankQuestion[]) =>
  bank.map((question) => ({
    id: question.id,
    type: question.type,
    tags: question.tags,
    passage: question.passage ?? null,
  }));

test("the N3 standard bank makes two whole N3 tests that share no question", async () => {
  const bank = await loadQuestions("content/review-banks/n3-jlpt-mock-standard.json");
  assert.equal(bank.length, 204);
  assert.equal(new Set(bank.map((question) => question.id)).size, bank.length);
  for (const question of bank) {
    questionSchema.parse(question);
    assert.ok(question.tags.includes("jlpt:n3"), question.id);
    assert.ok(question.tags.includes("reng-exam:standard"), question.id);
    assert.ok(jlptPartOf(question), `${question.id} names its part`);
    if (question.type === "listen") {
      assert.ok(existsSync(`public/audio/lessons/${question.audio}.mp3`), question.id);
    }
  }
  const source = describeExamSource("bank", "", candidates(bank));
  assert.ok(source?.kind === "bank");
  assert.equal(source.totalExams, 2);
  assert.equal(examTitleFor(source, 0), "Đề Reng N3 chuẩn số 1");
  const first = composeJlptExam(candidates(bank), [], "N3", "standard:1");
  assert.deepEqual(first.counts, { vocabulary: 35, grammarReading: 39, listening: 28 });
  const uses = first.questionIds.map((questionId) => ({ questionId, practiceDate: "2026-12-09" }));
  const second = composeJlptExam(candidates(bank), uses, "N3", "standard:2");
  assert.equal(second.questionIds.filter((id) => first.questionIds.includes(id)).length, 0);
});

test("a class that pins the N3 bank finds both fixed N3 exams in its library", async () => {
  const bank = await loadQuestions("content/review-banks/n3-jlpt-mock-standard.json");
  // The library reads a bank through this filter (listVersionExamQuestions), so one part it drops
  // leaves the class without any N3 exam: the eight 発話表現 did until 30/12/2026.
  const taken = bank.filter(asksLikeJlptTest);
  assert.deepEqual(
    bank.filter((question) => !taken.includes(question)).map((question) => question.id),
    [],
  );
  const source = describeExamSource("bank", "", candidates(taken));
  assert.ok(source?.kind === "bank");
  assert.equal(source.totalExams, 2);
  const fixed = describeFixedExamSources(
    "bank",
    "",
    new Set(taken.map((question) => question.id)),
    fixedRengExamSets(),
  );
  assert.deepEqual(
    fixed.map((exam) => (exam.kind === "fixed" ? exam.setId : null)),
    ["reng-n3-1", "reng-n3-2"],
  );
  // Those eight print only how to answer, so the clip has to ask the question.
  for (const question of taken) {
    if (question.tags.includes("listening-utterance")) {
      assert.match(question.transcript ?? "", /何と言いますか/u, question.id);
    }
  }
});

test("the N3 exam bank keeps its listening identical to the voiced set", async () => {
  const bank = await loadQuestions("content/review-banks/n3-jlpt-mock-standard.json");
  const voiced = await loadQuestions("content/listening/n3-reng-exam-standard.json");
  const byId = (first: BankQuestion, second: BankQuestion) => first.id.localeCompare(second.id);
  assert.deepEqual(bank.filter((question) => question.type === "listen").sort(byId), voiced);
});

test("the N3 exam bank repeats no question id of the N3 weekly units", async () => {
  const units = await Promise.all(
    Array.from({ length: 16 }, (_, index) =>
      loadQuestions(`content/starters/n3-unit-${String(index + 1).padStart(2, "0")}.json`),
    ),
  );
  const unitIds = new Set(units.flat().map((question) => question.id));
  const bank = await loadQuestions("content/review-banks/n3-jlpt-mock-standard.json");
  assert.deepEqual(
    bank.filter((question) => unitIds.has(question.id)).map((question) => question.id),
    [],
  );
});
