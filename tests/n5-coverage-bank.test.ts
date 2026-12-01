import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { parseAssignableQuestion } from "../lib/assignment";
import { gradeQuestion } from "../lib/grading/grade";
import { jlptPartOf } from "../lib/jlpt-parts";
import { findFuriganaProblems } from "../lib/lesson-draft";
import { lessonDraftSchema } from "../lib/lesson-schema";

const BANKS = ["n5-jlpt-mock", "n5-coverage", "n5-minna-1-25", "n5-daily-with-listening"] as const;

interface RawQuestion {
  id: string;
  tags?: string[];
  prompt?: string;
  options?: string[];
  answer?: number[];
}

async function questionsOf(name: string): Promise<RawQuestion[]> {
  return JSON.parse(await readFile(`content/review-banks/${name}.json`, "utf8")).content.questions;
}

function plain(text: string) {
  return text.replace(/\{([^|{}]+)\|[^{}]+\}/gu, "$1").replace(/\[\[|\]\]/gu, "");
}

test("the N5 coverage bank holds assignable single-choice questions in exam parts", async () => {
  const raw = JSON.parse(await readFile("content/review-banks/n5-coverage.json", "utf8"));
  const bank = lessonDraftSchema.parse(raw);
  const questions = bank.content.questions;
  assert.ok(questions.length >= 100 && questions.length <= 500);
  assert.deepEqual(findFuriganaProblems(questions), []);
  const parts = new Set<string>();
  const positions = [0, 0, 0, 0];
  for (const item of questions) {
    const part = jlptPartOf(item);
    assert.ok(part && part.section !== "listening", `${item.id} has a language part`);
    parts.add(part.tag);
    const question = parseAssignableQuestion(item);
    assert.equal(question.type, "choice", item.id);
    assert.equal(question.options.length, 4, item.id);
    assert.equal(new Set(question.options).size, 4, `${item.id} has four different options`);
    assert.equal(question.answer.length, 1, item.id);
    assert.equal(gradeQuestion(question, question.answer).isCorrect, true, item.id);
    positions[question.answer[0]] += 1;
  }
  // Every written N5 part is covered: kanji reading, orthography, context, paraphrase, grammar
  // form and the ★ question.
  assert.ok(parts.size >= 6, [...parts].join(", "));
  // The right answer is spread over the four positions, not mostly first.
  assert.ok(Math.max(...positions) - Math.min(...positions) <= questions.length * 0.1);
});

test("the N5 coverage bank writes only N5 kanji, except the look-alikes of a spelling question", async () => {
  const allowed = new Set(
    (JSON.parse(await readFile("content/kanji/n5.json", "utf8")).items as { kanji: string }[]).map(
      (item) => item.kanji,
    ),
  );
  const offenders: string[] = [];
  for (const question of await questionsOf("n5-coverage")) {
    const spelling = question.tags?.includes("orthography");
    const text = `${question.prompt ?? ""}${spelling ? "" : (question.options ?? []).join("")}`;
    for (const char of plain(text).match(/[一-鿿々]/gu) ?? []) {
      if (!allowed.has(char)) {
        offenders.push(`${question.id}: ${char}`);
      }
    }
  }
  assert.deepEqual(offenders, []);
});

test("the N5 coverage bank reuses no id of another N5 bank, and the banks ask every N5 kanji as a reading or spelling", async () => {
  // The older banks share their listening questions (n5-mock-01…), so only the new bank is checked.
  const own = (await questionsOf("n5-coverage")).map((question) => question.id);
  assert.equal(new Set(own).size, own.length);
  const others = new Set(
    (await Promise.all(BANKS.filter((name) => name !== "n5-coverage").map(questionsOf)))
      .flat()
      .map((question) => question.id),
  );
  assert.deepEqual(
    own.filter((id) => others.has(id)),
    [],
  );

  // The Minna bank asks a few kanji in typed reading questions (tag "kanji").
  const asked = [
    ...(await questionsOf("n5-jlpt-mock")),
    ...(await questionsOf("n5-coverage")),
    ...(await questionsOf("n5-minna-1-25")),
  ]
    .filter((question) =>
      ["kanji-reading", "orthography", "kanji"].some((part) => question.tags?.includes(part)),
    )
    .map((question) => plain(`${question.prompt ?? ""}${(question.options ?? []).join("")}`))
    .join("");
  const kanji = JSON.parse(await readFile("content/kanji/n5.json", "utf8")).items as {
    kanji: string;
  }[];
  assert.deepEqual(
    kanji.filter((item) => !asked.includes(item.kanji)).map((item) => item.kanji),
    [],
  );
});
