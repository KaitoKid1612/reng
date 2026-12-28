import assert from "node:assert/strict";
import { test } from "node:test";

import { ADMIN_SECTIONS } from "../components/guide/admin-sections";
import { GUIDE_QUESTIONS } from "../components/guide/guide-questions";
import { LEARNER_SECTIONS } from "../components/guide/learner-sections";
import { TEACHER_SECTIONS } from "../components/guide/teacher-sections";

const SECTIONS = [...LEARNER_SECTIONS, ...TEACHER_SECTIONS, ...ADMIN_SECTIONS];
// About two lines on a desktop screen and four on a phone.
const LONGEST_LINE = 170;
const MOST_POINTS = 5;

test("the user guide keeps every line short enough to scan", () => {
  const blocks = [
    ...SECTIONS.flatMap((section) =>
      section.topics.map(({ title, text, points }) => ({ title, text, points })),
    ),
    ...GUIDE_QUESTIONS.map(({ question, answer, points }) => ({
      title: question,
      text: answer,
      points,
    })),
  ];
  for (const { title, text, points = [] } of blocks) {
    assert.ok(text || points.length, `${title}: has no content`);
    assert.ok(points.length <= MOST_POINTS, `${title}: ${points.length} points`);
    for (const line of [text ?? "", ...points]) {
      assert.ok(line.length <= LONGEST_LINE, `${title}: ${line.length} characters: ${line}`);
      assert.equal(line.split("**").length % 2, 1, `${title}: unclosed bold in: ${line}`);
    }
  }
});

test("every section of the user guide has its own address", () => {
  const ids = SECTIONS.map((section) => section.id);
  assert.equal(new Set(ids).size, ids.length);
});
