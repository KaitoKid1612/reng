import assert from "node:assert/strict";
import { test } from "node:test";

import { findChineseStarter, HSK1_STARTERS } from "@/lib/chinese-starters";
import { stageTag } from "@/lib/course-map";
import { createHskVocabSession, HSK_VOCAB_KINDS, wrongTones } from "@/lib/hsk-vocab";
import { HSK1_VOCAB, HSK1_VOCAB_PAGES } from "@/lib/hsk-vocab-data";
import { toOrderPieces } from "@/lib/order-pieces";
import { gradeQuestion } from "@/lib/grading/grade";
import { isChineseStarter, starterCoursesFor } from "@/lib/starter-course-list";
import { findStarterLesson } from "@/lib/starter-lessons";
import { reviewTeachingDraft, teachingPublishedContentSchema } from "@/lib/teaching-content";
import { generateTeachingSlides, hasSlideChanges } from "@/lib/teaching-templates";

import type { TeachingDraft } from "@/lib/teaching-content";

// Names and places the lessons may use from the start, besides the words taught.
const NAMES = ["越南", "河内", "北京", "王", "李", "阮", "明", "月", "兰", "南"];

const wordsOf = (draft: TeachingDraft) => draft.content.vocab.map((item) => item.text);

function knownWords(lesson: number) {
  const words = new Set([
    ...NAMES,
    ...HSK1_STARTERS.slice(0, lesson).flatMap((starter) => wordsOf(starter.draft)),
  ]);
  // 没 stands alone once 没有 is known.
  if (words.has("没有")) {
    words.add("没");
  }
  return words;
}

// Whether a run of characters can be cut entirely into known words.
function isReadable(run: string, words: ReadonlySet<string>) {
  const reachable = [true];
  for (let end = 1; end <= run.length; end += 1) {
    reachable[end] = [1, 2, 3, 4, 5].some(
      (size) => size <= end && reachable[end - size] && words.has(run.slice(end - size, end)),
    );
  }
  return reachable[run.length];
}

function chineseOf({ content }: TeachingDraft) {
  const sentences = [...content.vocab, ...content.grammar].flatMap((item) => item.examples);
  return [
    ...sentences.map((example) => example.text),
    ...content.dialogue.map((line) => line.text),
    ...content.questions.flatMap((question) => [
      question.prompt,
      question.passage ?? "",
      ...(question.type === "order" ? [toOrderPieces(question).join("")] : []),
      ...(question.type === "match" ? [...question.left, ...question.right] : []),
      ...(question.type === "choice"
        ? question.answer.map((index) => question.options[index])
        : []),
    ]),
  ];
}

test("the HSK 1 course teaches the 300 words once each, over 15 lessons", () => {
  const words = HSK1_STARTERS.flatMap((starter) => wordsOf(starter.draft));
  assert.equal(HSK1_STARTERS.length, 15);
  assert.equal(words.length, 300);
  assert.equal(new Set(words).size, 300);
  assert.deepEqual(
    HSK1_VOCAB.items.map((item) => item.word),
    words,
    "the public word list is the course's",
  );
  assert.equal(HSK1_VOCAB_PAGES.length, 15);
  for (const [index, page] of HSK1_VOCAB_PAGES.entries()) {
    assert.equal(page.lesson, index + 1);
    assert.ok(HSK1_STARTERS[index].draft.title.endsWith(page.title), page.title);
  }
});

for (const [index, starter] of HSK1_STARTERS.entries()) {
  const { draft } = starter;
  test(`${starter.id} can be published as written and only uses words taught so far`, () => {
    assert.equal(draft.order, index + 1);
    assert.equal(draft.content.context.languageTag, "zh-Hans");
    assert.deepEqual(reviewTeachingDraft(draft), { problems: [], warnings: [] });
    teachingPublishedContentSchema.parse(draft.content);
    assert.equal(draft.content.questions.length, 40);
    const tag = stageTag(starter.courseId, draft.order);
    assert.equal(tag, starter.id);
    for (const question of draft.content.questions) {
      assert.ok(question.tags.includes(tag), question.id);
    }
    const words = knownWords(draft.order);
    for (const text of chineseOf(draft)) {
      for (const run of text.match(/\p{Script=Han}+/gu) ?? []) {
        assert.ok(isReadable(run, words), `${run} in "${text}"`);
      }
    }
  });

  test(`${starter.id} accepts its own answers and refuses a wrong one`, () => {
    for (const question of draft.content.questions) {
      const parsed = teachingPublishedContentSchema.shape.questions.element.parse(question);
      const answer = question.type === "fill" ? question.answer[0] : question.answer;
      assert.equal(gradeQuestion(parsed, answer).isCorrect, true, question.id);
      if (question.type === "choice") {
        const wrong = (question.answer[0] + 1) % question.options.length;
        assert.equal(gradeQuestion(parsed, [wrong]).isCorrect, false, question.id);
      }
    }
  });

  test(`${starter.id}: building slides again adds only slides for new words`, () => {
    assert.equal(hasSlideChanges(generateTeachingSlides(draft).changes), false);
    const added = { ...draft.content.vocab[0], id: "v-new", text: "新词", examples: [] };
    const changed = {
      ...draft,
      content: { ...draft.content, vocab: [...draft.content.vocab, added] },
    };
    assert.deepEqual(generateTeachingSlides(changed).changes.added, ["g-vocab-v-new"]);
  });
}

test("a class is only offered courses in the language and script it learns", () => {
  const ids = (tag: Parameters<typeof starterCoursesFor>[0]) =>
    starterCoursesFor(tag).map((course) => course.courseId);
  assert.deepEqual(ids("zh-Hans"), ["hsk1"]);
  assert.deepEqual(ids("zh-Hant"), []);
  assert.ok(ids("ja-JP").includes("minna-1") && !ids("ja-JP").includes("hsk1"));
  const chinese = findChineseStarter("hsk1-01");
  const japanese = findStarterLesson("minna-1-01");
  assert.ok(chinese && japanese);
  assert.equal(isChineseStarter(chinese), true);
  assert.equal(isChineseStarter(japanese), false);
  assert.equal(findStarterLesson("hsk1-01"), undefined);
});

test("wrong tones keep the syllables and never repeat the right reading", () => {
  assert.deepEqual(wrongTones("nǐ"), ["nī", "ní", "nì"]);
  assert.equal(wrongTones("lǎoshī").length, 6);
  assert.deepEqual(wrongTones("ma"), []);
});

test("an HSK 1 session asks every word once with four different options", () => {
  const items = HSK1_VOCAB.items;
  const session = createHskVocabSession(items, HSK_VOCAB_KINDS, items.length);
  assert.equal(session.length, items.length);
  assert.equal(new Set(session.map((question) => question.item.id)).size, items.length);
  for (const question of session) {
    assert.equal(new Set(question.options).size, 4, question.id);
    const right = { meaning: "meaning", word: "word", pinyin: "reading" } as const;
    assert.equal(question.options[question.answerIndex], question.item[right[question.kind]]);
  }
});
