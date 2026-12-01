import assert from "node:assert/strict";
import { test } from "node:test";

import { describeExamSource } from "../lib/exam-library";
import { findWholeTestDraft, wholeTestSets } from "../lib/jlpt-exam-sets";
import { findPublishProblems, parseLessonDraftState } from "../lib/lesson-draft";

// "Thêm vào thư viện" (lib/server/whole-tests.ts) publishes each whole test as its file holds it,
// and the exam library then knows the added lesson by the same set id it was added with.
test("every whole test that ships with Reng publishes as written and is found again in a library", () => {
  const sets = wholeTestSets();
  assert.equal(sets.length, 12);
  for (const set of sets) {
    const draft = findWholeTestDraft(set.id);
    assert.ok(draft, set.id);
    const state = parseLessonDraftState({
      metadata: {
        title: draft.title,
        titleJa: draft.titleJa,
        summary: draft.summary,
        order: draft.order,
        courseId: draft.courseId,
      },
      content: draft.content,
    });
    assert.deepEqual(findPublishProblems(state), [], set.id);
    const source = describeExamSource(
      "lesson",
      draft.title,
      draft.content.questions.map((question) => ({
        id: question.id,
        type: question.type,
        tags: question.tags,
        passage: question.passage ?? null,
      })),
    );
    assert.equal(source?.kind === "official" && source.setId, set.id);
  }
  assert.equal(findWholeTestDraft("reng-n5-1"), null);
});
