import "server-only";

import { createHash } from "node:crypto";

import { z } from "zod";

import { getTeacherClass, listClassLessons, setClassLesson } from "@/lib/server/classes";
import {
  createLessonFromStarter,
  loadLessonEditor,
  publishLessonDraft,
} from "@/lib/server/lessons";
import { createServiceClient, selectRows, ServiceError } from "@/lib/server/supabase";
import {
  confirmStarterAnswers,
  createTeachingLessonFromStarter,
  publishTeachingLesson,
} from "@/lib/server/teaching-lessons";
import { isChineseStarter, starterCoursesFor } from "@/lib/starter-course-list";
import { starterFingerprint } from "@/lib/starter-lessons";

import type { ChineseStarter } from "@/lib/chinese-starters";
import type { StarterLesson } from "@/lib/starter-lessons";

export interface StarterCourseResult {
  added: string[];
  alreadyInClass: number;
  // Lessons the teacher has edited but not published: Reng never publishes a teacher's edits.
  editedDrafts: string[];
  // Lessons whose draft cannot be published as it stands (for example audio missing on Reng).
  notPublishable: string[];
}

// One request id per class and starter, so a second click while the first is still running
// gets the same lesson back instead of a duplicate.
function requestIdFor(classId: string, starter: { id: string }) {
  const hex = createHash("sha256").update(`starter-course:${classId}:${starter.id}`).digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

const ownedStarterSchema = z.object({
  id: z.string(),
  creation_fingerprint: z.string(),
  published_version_id: z.uuid().nullable(),
});

// Publishes a starter copy that has no published version yet, unless the teacher has started
// editing it: Reng never publishes a teacher's half-finished edits.
async function publishUntouchedDraft(teacherId: string, lessonId: string, isNew: boolean) {
  let editor;
  try {
    editor = await loadLessonEditor(teacherId, lessonId);
  } catch (error) {
    if (error instanceof ServiceError && error.code === "invalid_draft") {
      return "invalid" as const;
    }
    throw error;
  }
  if (editor.publishedVersionId) {
    return editor.publishedVersionId;
  }
  if (!isNew && editor.differsFromStarter) {
    return "edited" as const;
  }
  const published = await publishLessonDraft(teacherId, lessonId, editor.revision, editor.draft);
  return published.status === "published" ? published.versionId : ("invalid" as const);
}

async function publishUntouchedChineseDraft(
  teacherId: string,
  lessonId: string,
  starter: ChineseStarter,
) {
  const { editor, isUntouched } = await confirmStarterAnswers(teacherId, lessonId, starter);
  if (editor.publishedVersionId) {
    return editor.publishedVersionId;
  }
  if (!isUntouched) {
    return "edited" as const;
  }
  const published = await publishTeachingLesson(teacherId, lessonId, editor.revision);
  return published.status === "published" ? published.versionId : ("invalid" as const);
}

async function createAndPublish(
  teacherId: string,
  classId: string,
  starter: StarterLesson | ChineseStarter,
  existingId: string | undefined,
) {
  const requestId = requestIdFor(classId, starter);
  if (isChineseStarter(starter)) {
    const lessonId =
      existingId ?? (await createTeachingLessonFromStarter(teacherId, starter, requestId));
    return { lessonId, version: await publishUntouchedChineseDraft(teacherId, lessonId, starter) };
  }
  const lessonId = existingId ?? (await createLessonFromStarter(teacherId, starter, requestId));
  return { lessonId, version: await publishUntouchedDraft(teacherId, lessonId, !existingId) };
}

export interface StarterCourseSchedule {
  // When the course's first lesson opens.
  startsAt: string;
  // Days between one lesson's opening and the next; 0 opens the whole course at once.
  spacingDays: number;
}

const DAY_MS = 86_400_000;

// Puts every lesson of a starter course in the class, in the course's order, lesson k opening
// k - 1 spacings after the start, so a weekly course keeps unit k in week k.
// A lesson the teacher already made from a starter is reused; a missing one is made from the
// starter and published as Reng wrote it. Lessons already in the class keep their place.
export async function addStarterCourseToClass(
  teacherId: string,
  classId: string,
  courseId: string,
  schedule: StarterCourseSchedule,
): Promise<StarterCourseResult> {
  const classRow = await getTeacherClass(teacherId, classId);
  // A class only takes courses written in the language it learns.
  const course = starterCoursesFor(classRow.language_tag).find(
    (item) => item.courseId === courseId,
  );
  if (!course || !classRow.active) {
    throw new ServiceError("not_found");
  }
  const [owned, classLessons] = await Promise.all([
    selectRows(
      createServiceClient()
        .from("lessons")
        .select("id, creation_fingerprint, published_version_id")
        .eq("owner_id", teacherId)
        .is("archived_at", null)
        .in("creation_fingerprint", course.starters.map(starterFingerprint))
        .order("created_at"),
      ownedStarterSchema,
    ),
    listClassLessons(classId),
  ]);
  const inClass = new Set(classLessons.map((lesson) => lesson.lessonId));
  let orderNo = Math.max(0, ...classLessons.map((lesson) => lesson.orderNo));
  const startsAt = new Date(schedule.startsAt).getTime();
  const result: StarterCourseResult = {
    added: [],
    alreadyInClass: 0,
    editedDrafts: [],
    notPublishable: [],
  };
  for (const [index, starter] of course.starters.entries()) {
    const copies = owned.filter((row) => row.creation_fingerprint === starterFingerprint(starter));
    if (copies.some((row) => inClass.has(row.id))) {
      result.alreadyInClass += 1;
      continue;
    }
    // Two copies of one starter: the published one is the one the teacher has been using.
    const copy = copies.find((row) => row.published_version_id) ?? copies[0];
    const { lessonId, version } = copy?.published_version_id
      ? { lessonId: copy.id, version: copy.published_version_id }
      : await createAndPublish(teacherId, classId, starter, copy?.id);
    if (version === "edited") {
      result.editedDrafts.push(starter.draft.title);
      continue;
    }
    if (version === "invalid") {
      result.notPublishable.push(starter.draft.title);
      continue;
    }
    const versionId = version;
    orderNo += 1;
    const availableAt = new Date(startsAt + index * schedule.spacingDays * DAY_MS).toISOString();
    await setClassLesson(teacherId, { classId, lessonId, versionId, orderNo, availableAt });
    result.added.push(starter.draft.title);
  }
  return result;
}
