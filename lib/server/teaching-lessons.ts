import "server-only";

import { z } from "zod";

import {
  reviewTeachingDraft,
  teachingDraftSchema,
  teachingPublishedContentSchema,
} from "@/lib/teaching-content";
import { lessonIdSchema } from "@/lib/server/lessons";
import { callRpc, createServiceClient, selectRows, ServiceError } from "@/lib/server/supabase";
import { canonicalJson, starterFingerprint } from "@/lib/starter-lessons";

import type { ChineseStarter } from "@/lib/chinese-starters";
import type { TeachingDraft } from "@/lib/teaching-content";

const editorSchema = teachingDraftSchema
  .extend({
    lessonId: z.string(),
    revision: z.number().int().nonnegative(),
    savedAt: z.iso.datetime({ offset: true }),
    publishedVersionId: z.uuid().nullable(),
    visibility: z.enum(["public", "class"]),
    versionCount: z.number().int().nonnegative(),
    reviewedIds: z.array(z.string()),
  })
  .strict();

export type TeachingEditorData = z.infer<typeof editorSchema>;

export function toTeachingDraft(editor: TeachingEditorData): TeachingDraft {
  return {
    title: editor.title,
    order: editor.order,
    content: editor.content,
    authoring: editor.authoring,
  };
}

// Returns null for missing, foreign or schema v1 lessons so the caller can choose the v1 editor.
export async function loadTeachingEditor(teacherId: string, lessonId: string) {
  if (!lessonIdSchema.safeParse(lessonId).success) {
    return null;
  }
  return callRpc(
    "get_teaching_editor",
    { p_teacher_id: teacherId, p_lesson_id: lessonId },
    editorSchema.nullable(),
  );
}

export async function createTeachingLesson(
  teacherId: string,
  requestId: string,
  draft: TeachingDraft,
) {
  return callRpc(
    "create_teaching_lesson",
    {
      p_teacher_id: teacherId,
      p_request_id: requestId,
      p_title: draft.title,
      p_order: draft.order,
      p_content: draft.content,
      p_authoring: draft.authoring,
    },
    lessonIdSchema,
  );
}

export async function createTeachingLessonFromStarter(
  teacherId: string,
  starter: ChineseStarter,
  requestId: string,
) {
  const { draft } = starter;
  const lessonId = await callRpc(
    "insert_lesson_copy",
    {
      p_teacher_id: teacherId,
      p_request_id: requestId,
      p_fingerprint: starterFingerprint(starter),
      p_title: draft.title,
      p_title_ja: "",
      p_summary: "",
      p_order: draft.order,
      p_course_id: starter.courseId,
      p_content: draft.content,
      p_authoring: draft.authoring,
      p_source_version_id: null,
      p_attribution: null,
    },
    lessonIdSchema,
  );
  await confirmStarterAnswers(teacherId, lessonId, starter);
  return lessonId;
}

/**
 * Reng's review stands for the teacher's on a starter's own questions, so a lesson still equal to
 * its starter can be published as it is; editing a question drops its confirmation as in any
 * Chinese lesson. Returns the lesson's editor and whether it still equals the starter.
 */
export async function confirmStarterAnswers(
  teacherId: string,
  lessonId: string,
  starter: ChineseStarter,
) {
  const editor = await loadTeachingEditor(teacherId, lessonId);
  if (!editor) {
    throw new ServiceError("not_found");
  }
  const isUntouched = canonicalJson(editor.content) === canonicalJson(starter.draft.content);
  const questionIds = editor.content.questions.map((question) => question.id);
  if (!isUntouched || questionIds.every((id) => editor.reviewedIds.includes(id))) {
    return { editor, isUntouched };
  }
  const saved = await saveTeachingDraft(
    teacherId,
    lessonId,
    editor.revision,
    toTeachingDraft(editor),
    questionIds,
  );
  if (saved.status === "conflict") {
    throw new ServiceError("revision_conflict");
  }
  return { editor: saved.editor, isUntouched };
}

function parseDraft(value: unknown) {
  const parsed = teachingDraftSchema.safeParse(value);
  if (!parsed.success) {
    throw new ServiceError("invalid_draft");
  }
  return parsed.data;
}

export type TeachingSaveResult =
  { status: "saved"; editor: TeachingEditorData } | { status: "conflict"; revision: number };

// Confirming answers saves the draft and records a review of exactly that saved content.
export async function saveTeachingDraft(
  teacherId: string,
  lessonId: string,
  revision: number,
  value: unknown,
  confirmedIds: readonly string[] = [],
): Promise<TeachingSaveResult> {
  const draft = parseDraft(value);
  for (const id of confirmedIds) {
    const question = draft.content.questions.find((item) => item.id === id);
    const isComplete =
      question &&
      question.prompt &&
      question.explain &&
      question.answer.length > 0 &&
      (question.type === "choice"
        ? question.options.every(Boolean) &&
          question.answer.every((answer) => answer < question.options.length)
        : question.answer.every(Boolean));
    if (!isComplete) {
      throw new ServiceError("review_invalid");
    }
  }
  try {
    const editor = await callRpc(
      "save_teaching_draft",
      {
        p_teacher_id: teacherId,
        p_lesson_id: lessonId,
        p_expected_revision: revision,
        p_title: draft.title,
        p_order: draft.order,
        p_content: draft.content,
        p_authoring: draft.authoring,
        p_confirmed_ids: confirmedIds,
      },
      editorSchema,
    );
    return { status: "saved", editor };
  } catch (error) {
    if (error instanceof ServiceError && error.code === "revision_conflict") {
      const current = await loadTeachingEditor(teacherId, lessonId);
      if (current) {
        return { status: "conflict", revision: current.revision };
      }
    }
    throw error;
  }
}

export type TeachingPublishResult =
  | { status: "published"; versionId: string; revision: number }
  | { status: "invalid"; problems: string[] }
  | { status: "conflict"; revision: number };

// Publishes the saved draft only. Visibility, class assignment and email stay separate steps.
export async function publishTeachingLesson(
  teacherId: string,
  lessonId: string,
  revision: number,
): Promise<TeachingPublishResult> {
  const editor = await loadTeachingEditor(teacherId, lessonId);
  if (!editor) {
    throw new ServiceError("not_found");
  }
  if (editor.revision !== revision) {
    return { status: "conflict", revision: editor.revision };
  }
  const { problems } = reviewTeachingDraft(toTeachingDraft(editor));
  const unreviewed = editor.content.questions.filter(
    (question) => !editor.reviewedIds.includes(question.id),
  );
  if (unreviewed.length) {
    problems.push(
      `Xác nhận đáp án sau lần sửa cuối cho ${unreviewed.length} câu luyện trước khi xuất bản.`,
    );
  }
  const content = teachingPublishedContentSchema.safeParse(editor.content);
  if (!problems.length && !content.success) {
    problems.push("Nội dung chưa đúng cấu trúc bài học. Kiểm tra lại từng bước.");
  }
  if (problems.length || !content.success) {
    return { status: "invalid", problems };
  }
  // The lesson keeps the course it was made for, which orders it in lists and on the course map.
  const [lesson] = await selectRows(
    createServiceClient().from("lessons").select("course_id").eq("id", lessonId),
    z.object({ course_id: z.string() }),
  );
  try {
    const versionId = await callRpc(
      "publish_lesson",
      {
        p_lesson_id: lessonId,
        p_owner_id: teacherId,
        p_expected_revision: revision,
        p_title: editor.title,
        p_title_ja: "",
        p_summary: content.data.objectives.join("; "),
        p_order_no: editor.order,
        p_course_id: lesson?.course_id || "chinese",
        p_content: content.data,
      },
      z.uuid(),
    );
    return { status: "published", versionId, revision: revision + 1 };
  } catch (error) {
    const current = await loadTeachingEditor(teacherId, lessonId);
    if (current && current.revision !== revision) {
      return { status: "conflict", revision: current.revision };
    }
    if (error instanceof ServiceError && error.code === "review_required") {
      return { status: "invalid", problems: ["Xác nhận lại đáp án các câu luyện rồi xuất bản."] };
    }
    throw error;
  }
}
