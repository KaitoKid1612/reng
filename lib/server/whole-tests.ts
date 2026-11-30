import "server-only";

import { createHash } from "node:crypto";

import { z } from "zod";

import { findWholeTestDraft } from "@/lib/jlpt-exam-sets";
import { JLPT_OFFICIAL_CREDIT, OFFICIAL_TEST_OPENS_AT } from "@/lib/jlpt-official";
import { getTeacherClass, listClassLessons, setClassLesson } from "@/lib/server/classes";
import { publishLessonDraft } from "@/lib/server/lessons";
import { callRpc, createServiceClient, selectOptional, ServiceError } from "@/lib/server/supabase";

// "Thêm vào thư viện" on the Luyện đề page: the class owner adds a whole JLPT test that ships with
// Reng (an official workbook test or a supplied test) to a class. The teacher gets the test as a
// lesson of their own, created once and published, and the class pins it. The lesson stays closed
// to learners until OFFICIAL_TEST_OPENS_AT, so they meet its questions only in the mock exam.
//
// The fingerprint and request id match scripts/official-test-sql.ts, which did this by hand
// before: a test it already gave a teacher is found again, never created twice.
function creationRequestId(fingerprint: string, teacherId: string) {
  const hex = createHash("md5").update(`${fingerprint}:${teacherId}`).digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const lessonRowSchema = z.object({
  draft_revision: z.number().int(),
  published_version_id: z.uuid().nullable(),
});

export async function addWholeTestToClass(
  teacherId: string,
  classId: string,
  setId: string,
  now: Date,
) {
  const test = findWholeTestDraft(setId);
  if (!test) {
    throw new ServiceError("not_found");
  }
  const classRow = await getTeacherClass(teacherId, classId);
  if (!classRow.active || classRow.language_tag !== "ja-JP") {
    throw new ServiceError("not_japanese");
  }
  const { questions } = test.content;
  // A workbook test credits jlpt.jp on every question; a supplied test one source or none.
  const isWorkbook = questions.some((question) =>
    question.tags.some((tag) => /^official:jlpt-\d{4}$/u.test(tag)),
  );
  const credit = isWorkbook ? JLPT_OFFICIAL_CREDIT : (questions[0]?.source?.credit ?? null);
  const fingerprint = `jlpt-official:${test.id}`;
  const lessonId = await callRpc(
    "insert_lesson_copy",
    {
      p_teacher_id: teacherId,
      p_request_id: creationRequestId(fingerprint, teacherId),
      p_fingerprint: fingerprint,
      p_title: test.title,
      p_title_ja: test.titleJa,
      p_summary: test.summary,
      p_order: test.order,
      p_course_id: test.courseId,
      p_content: test.content,
      p_authoring: {},
      p_source_version_id: null,
      p_attribution: credit,
    },
    z.string(),
  );
  const lesson = await selectOptional(
    createServiceClient()
      .from("lessons")
      .select("draft_revision, published_version_id")
      .eq("id", lessonId)
      .eq("owner_id", teacherId)
      .is("archived_at", null)
      .maybeSingle(),
    lessonRowSchema,
  );
  if (!lesson) {
    // The teacher archived the lesson an earlier add created.
    throw new ServiceError("test_archived");
  }
  // A lesson published before (by an earlier add, or by hand) keeps its published version; a new
  // one is published as the file holds it, which also registers the audio that ships with Reng.
  let versionId = lesson.published_version_id;
  if (!versionId) {
    const result = await publishLessonDraft(teacherId, lessonId, lesson.draft_revision, {
      metadata: {
        title: test.title,
        titleJa: test.titleJa,
        summary: test.summary,
        order: test.order,
        courseId: test.courseId,
      },
      content: test.content,
    });
    if (result.status !== "published") {
      throw new ServiceError(result.status === "conflict" ? "conflict" : "invalid_items");
    }
    versionId = result.versionId;
  }
  const lessons = await listClassLessons(classId);
  const pinned = lessons.find((item) => item.lessonId === lessonId);
  if (pinned) {
    throw new ServiceError("already_added");
  }
  const opensAt =
    Date.parse(OFFICIAL_TEST_OPENS_AT) > now.getTime() ? OFFICIAL_TEST_OPENS_AT : now.toISOString();
  await setClassLesson(teacherId, {
    classId,
    lessonId,
    versionId,
    orderNo: Math.max(0, ...lessons.map((item) => item.orderNo)) + 1,
    availableAt: opensAt,
  });
  return { lessonId };
}
