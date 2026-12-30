import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { answerSecondsFor, examBookletPrompts, firstUnheardClip } from "../lib/exam-listening";
import {
  composeJlptExam,
  describeJlptStructureGap,
  fillsJlptTest,
  isJlptTestBefore2020,
  jlptExamMinutes,
  planExamPacing,
} from "../lib/jlpt";
import { asksLikeJlptTest, isListeningPromptSpoken } from "../lib/jlpt-parts";

import type { JlptSection } from "../lib/jlpt";

interface BankQuestion {
  id: string;
  type: string;
  tags: string[];
  options?: string[];
  passage?: string | null;
  prompt?: string;
  transcript?: string | null;
}

async function readBank(file: string): Promise<BankQuestion[]> {
  const bank = JSON.parse(await readFile(file, "utf8"));
  return bank.questions ?? bank.content.questions;
}

test("発話表現 and 即時応答 questions that print their replies stay out of mock exams", () => {
  const spoken = { type: "listen", tags: ["listening", "section:4"], options: ["1", "2", "3"] };
  const printed = { ...spoken, options: ["はい、昨日 出しました。", "いいえ。", "どうぞ。"] };
  assert.equal(asksLikeJlptTest(spoken), true);
  assert.equal(asksLikeJlptTest(printed), false);
  // Other listening parts print their choices in the real test booklet too.
  assert.equal(asksLikeJlptTest({ ...printed, tags: ["listening", "section:1"] }), true);
  assert.equal(asksLikeJlptTest({ type: "choice", tags: ["kanji-reading"], options: ["a"] }), true);
});

test("a 発話表現 that prints only how to answer takes its question from the clip", () => {
  const question = {
    type: "listen",
    tags: ["jlpt:n3", "listening-utterance"],
    options: ["1", "2", "3"],
    prompt:
      "発話表現｜説明を聞いて、男の人が何と言うか、最もよいものを１から３の中から一つえらんでください。",
    transcript: "ナレーター：男の人は先に帰ります。何と言いますか。男：１、お先に失礼します。",
  };
  assert.equal(asksLikeJlptTest(question), true);
  // A printed situation the clip never tells still keeps the question out.
  const untold = { ...question, prompt: "発話表現｜店でシャツを着てみたいです。何と言いますか。" };
  assert.equal(asksLikeJlptTest(untold), false);
  // Elsewhere the question differs each time, so an instruction alone asks nothing.
  const unasked = {
    ...question,
    tags: ["jlpt:n3", "listening-task"],
    prompt: "課題理解｜話を聞いて、最もよいものを一つえらんでください。",
  };
  assert.equal(asksLikeJlptTest(unasked), false);
});

test("the N4 daily bank still fills a real-size exam without its printed-reply questions", async () => {
  const bank = await readBank("content/review-banks/n4-daily-with-listening.json");
  // Ten 発話表現/即時応答 questions print their replies, and the ten older clips n4-mock-01…10
  // never say the question their prompt prints, so an exam cannot leave it to the audio.
  const printed = bank.filter((question) => !asksLikeJlptTest(question));
  assert.equal(printed.length, 20);
  assert.ok(printed.every((question) => /^n4-mock-(0[1-9]|1[0-9]|20)$/u.test(question.id)));
  const candidates = bank.filter(asksLikeJlptTest).map((question) => ({
    id: question.id,
    type: question.type,
    tags: question.tags,
    passage: question.passage ?? null,
  }));
  assert.ok(fillsJlptTest(candidates, "N4"));
  const exam = composeJlptExam(candidates, [], "N4", "realism");
  assert.deepEqual(exam.counts, { vocabulary: 28, grammarReading: 29, listening: 28 });
  const printedIds = new Set(printed.map((question) => question.id));
  assert.ok(exam.questionIds.every((id) => !printedIds.has(id)));
});

const sizes = (vocabulary: number, grammarReading: number, listening: number) => ({
  vocabulary,
  grammarReading,
  listening,
});

test("a test written before December 2020 keeps that test's minutes", () => {
  // The official workbooks: N4 2018 35/35/28 and N5 2012 33/32/24.
  assert.ok(isJlptTestBefore2020("N4", sizes(35, 35, 28)));
  assert.equal(jlptExamMinutes("N4", sizes(35, 35, 28)), 125);
  assert.equal(jlptExamMinutes("N5", sizes(33, 32, 24)), 105);
  // A book's written part alone: 30 + 60 minutes.
  assert.equal(jlptExamMinutes("N4", sizes(35, 35, 0)), 90);
  // Tests since 2020 and exams composed from a bank keep the current minutes.
  assert.equal(jlptExamMinutes("N4", sizes(28, 29, 28)), 115);
  assert.equal(jlptExamMinutes("N5", sizes(21, 22, 24)), 90);
  assert.equal(isJlptTestBefore2020("N5", sizes(25, 20, 20)), false);
  assert.equal(isJlptTestBefore2020("N4", sizes(25, 25, 20)), false);
});

test("an older test's sections run 30, 60 and 35 minutes at N4", () => {
  const sections: JlptSection[] = [
    ...Array<JlptSection>(35).fill("vocabulary"),
    ...Array<JlptSection>(35).fill("grammarReading"),
    ...Array<JlptSection>(28).fill("listening"),
  ];
  const pacing = planExamPacing("N4", 125, sections, "2026-12-01T01:00:00.000Z");
  assert.deepEqual(
    pacing.map((step) => step.minutes),
    [30, 60, 35],
  );
});

test("the listening run pauses longer after a conversation than after a short reply", () => {
  assert.equal(answerSecondsFor({ type: "listen", tags: ["section:1"] }), 12);
  assert.equal(answerSecondsFor({ type: "listen", tags: ["section:3"] }), 10);
  assert.equal(answerSecondsFor({ type: "listen", tags: ["section:4"] }), 8);
  assert.equal(answerSecondsFor({ type: "listen", tags: [] }), 10);
});

test("after a reload the listening run goes on from the first clip not heard", () => {
  assert.equal(firstUnheardClip(["a", "b", "c"], {}), 0);
  assert.equal(firstUnheardClip(["a", "b", "c"], { a: 1, b: 1 }), 2);
  assert.equal(firstUnheardClip(["a", "b"], { a: 1, b: 1 }), 2);
  // A clip without audio is passed over, not replayed from.
  assert.equal(firstUnheardClip(["a", null, "c"], { a: 1 }), 2);
});

test("exams unlike a real test say how far they are from it", () => {
  assert.equal(describeJlptStructureGap("N5", sizes(21, 22, 24)), null);
  assert.equal(describeJlptStructureGap("N4", sizes(35, 35, 28)), null);
  assert.equal(describeJlptStructureGap("N5", sizes(25, 20, 20)), "65 câu, đề N5 thật có 67 câu");
  assert.equal(describeJlptStructureGap("N4", sizes(23, 29, 28)), "80 câu, đề N4 thật có 85 câu");
  // An older test missing most of a section is not whole either.
  assert.equal(describeJlptStructureGap("N4", sizes(35, 10, 28)), "73 câu, đề N4 thật có 85 câu");
});

test("a limit shorter than the official time keeps listening's full minutes", () => {
  const older: JlptSection[] = [
    ...Array<JlptSection>(35).fill("vocabulary"),
    ...Array<JlptSection>(35).fill("grammarReading"),
    ...Array<JlptSection>(28).fill("listening"),
  ];
  // An older workbook test opened at 115 minutes, before it got its own 125.
  assert.deepEqual(
    planExamPacing("N4", 115, older, "2026-12-01T01:00:00.000Z").map((step) => step.minutes),
    [27, 53, 35],
  );
  const current: JlptSection[] = [
    ...Array<JlptSection>(28).fill("vocabulary"),
    ...Array<JlptSection>(29).fill("grammarReading"),
    ...Array<JlptSection>(28).fill("listening"),
  ];
  // The official limit splits as before; one too short for listening shrinks every section.
  assert.deepEqual(
    planExamPacing("N4", 115, current, "2026-12-01T01:00:00.000Z").map((step) => step.minutes),
    [25, 55, 35],
  );
  assert.deepEqual(
    planExamPacing("N4", 40, current, "2026-12-01T01:00:00.000Z").map((step) => step.minutes),
    [9, 19, 12],
  );
});

test("a mock exam prints its listening like the real booklet, leaving the question to the clip", () => {
  const questions = [
    {
      type: "listen",
      tags: ["listening", "section:1"],
      prompt: "課題理解｜女の人はいくら{払|はら}いますか。",
      transcript: "ナレーター：花屋で話しています。女の人はいくら{払|はら}いますか。女：…",
    },
    {
      type: "listen",
      tags: ["listening", "section:1"],
      prompt: "課題理解｜男の人は何を買いますか。",
      transcript: "女：きょうは寒いね。",
    },
    { type: "choice", tags: ["grammar-form"], prompt: "（　）に何を入れますか。" },
    {
      type: "listen",
      tags: ["listening", "section:4"],
      prompt: "即時応答｜話しかけられた言葉に合う返事を、1〜3から選んでください。",
      transcript: "男：この席、空いていますか。",
    },
    {
      type: "listen",
      tags: ["listening", "section:4"],
      prompt: "もんだい４　２ばん",
      transcript: "Ａ：…",
    },
  ];
  const booklet = examBookletPrompts(questions);
  assert.equal(booklet[0]?.prompt, "もんだい１　１ばん");
  assert.match(booklet[0]?.instruction ?? "", /^もんだい１では/u);
  // A clip that never says the question keeps it printed (and stays out of composed exams).
  assert.equal(booklet[1], null);
  assert.equal(booklet[2], null);
  assert.deepEqual(
    [booklet[3]?.prompt, Boolean(booklet[3]?.instruction)],
    ["もんだい４　１ばん", true],
  );
  // An official prompt already reads like the booklet.
  assert.equal(booklet[4], null);
  assert.equal(isListeningPromptSpoken(questions[0]), true);
  assert.equal(isListeningPromptSpoken(questions[1]), false);
});
