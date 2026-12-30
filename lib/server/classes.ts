import "server-only";

import { randomInt } from "node:crypto";

import { z } from "zod";

import { subjectForLanguage } from "@/lib/class-settings";
import { isMockExamLesson } from "@/lib/jlpt-exam-lessons";
import { DAILY_FORMATS } from "@/lib/jlpt-parts";
import { createJoinCode, isJoinCode } from "@/lib/join-code";
import { compareLessons } from "@/lib/lesson-order";
import {
  callRpc,
  createServiceClient,
  runMutation,
  selectEveryPageIn,
  selectOptional,
  selectRows,
  selectRowsIn,
  ServiceError,
} from "@/lib/server/supabase";
import { lessonLanguage } from "@/lib/teaching-language";

import type { ClassSettings } from "@/lib/class-settings";

const timestamp = z.iso.datetime({ offset: true });

const classRowSchema = z.object({
  id: z.uuid(),
  teacher_id: z.uuid(),
  name: z.string(),
  join_code: z.string(),
  join_enabled: z.boolean(),
  active: z.boolean(),
  pass_score: z.number().int(),
  capacity: z.number().int().nullable(),
  meeting_url: z.string().nullable(),
  subject: z.enum(["japanese", "chinese"]),
  language_tag: z.enum(["ja-JP", "zh-Hans", "zh-Hant"]),
  revision: z.number().int(),
  daily_practice_size: z.number().int().nullable(),
  daily_listening_count: z.number().int().nullable(),
  daily_practice_lesson_id: z.string().nullable(),
  daily_practice_format: z.enum(DAILY_FORMATS),
  self_study: z.boolean(),
  created_at: timestamp,
});

export type ClassRow = z.infer<typeof classRowSchema>;

const CLASS_COLUMNS =
  "id, teacher_id, name, join_code, join_enabled, active, pass_score, capacity, meeting_url, subject, language_tag, revision, daily_practice_size, daily_listening_count, daily_practice_lesson_id, daily_practice_format, self_study, created_at";

export type TeacherClass = Awaited<ReturnType<typeof listTeacherClasses>>[number];

export async function listTeacherClasses(teacherId: string) {
  const service = createServiceClient();
  const classes = await selectRows(
    service
      .from("classes")
      .select(CLASS_COLUMNS)
      .eq("teacher_id", teacherId)
      .order("created_at", { ascending: false }),
    classRowSchema,
  );
  if (!classes.length) {
    return [];
  }
  // Chunked and paged: a long id filter overflows the request, and 30 classes of 40 learners pass
  // the 1000-row cap, which would undercount members without an error.
  const members = await selectEveryPageIn(
    classes.map((item) => item.id),
    (chunk, from, to) =>
      service
        .from("enrollments")
        .select("class_id, user_id")
        .in("class_id", chunk)
        .is("left_at", null)
        .order("class_id")
        .order("user_id")
        .range(from, to),
    z.object({ class_id: z.uuid(), user_id: z.uuid() }),
  );
  return classes.map((item) => ({
    ...item,
    memberCount: members.filter(
      (member) => member.class_id === item.id && countsAsLearner(item, member.user_id),
    ).length,
  }));
}

// The owner of a teaching class is never one of its learners, even if they joined it before
// joining was refused; in a self-study class the owner is the only learner.
export function countsAsLearner(
  classRow: Pick<ClassRow, "teacher_id" | "self_study">,
  userId: string,
) {
  return classRow.self_study || userId !== classRow.teacher_id;
}

export async function getTeacherClass(teacherId: string, classId: string) {
  if (!z.uuid().safeParse(classId).success) {
    throw new ServiceError("not_found");
  }
  const row = await selectOptional(
    createServiceClient()
      .from("classes")
      .select(CLASS_COLUMNS)
      .eq("id", classId)
      .eq("teacher_id", teacherId)
      .maybeSingle(),
    classRowSchema,
  );
  if (!row) {
    throw new ServiceError("not_found");
  }
  return row;
}

async function insertWithFreshCode<T>(write: (code: string) => Promise<T>) {
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      return await write(createJoinCode(randomInt));
    } catch (error) {
      if (!(error instanceof ServiceError) || error.code !== "duplicate") {
        throw error;
      }
    }
  }
  throw new ServiceError("join_code_exhausted");
}

// A self-study class holds one seat and takes no codes; the database enrols the owner in it.
export async function createClass(
  teacherId: string,
  settings: ClassSettings,
  isSelfStudy: boolean,
) {
  return insertWithFreshCode(async (code) => {
    const row = await selectOptional(
      createServiceClient()
        .from("classes")
        .insert({
          teacher_id: teacherId,
          name: settings.name,
          pass_score: settings.passScore,
          join_code: code,
          join_enabled: !isSelfStudy,
          self_study: isSelfStudy,
          capacity: isSelfStudy ? 1 : settings.capacity,
          meeting_url: settings.meetingUrl || null,
          language_tag: settings.languageTag,
          subject: subjectForLanguage(settings.languageTag),
        })
        .select("id")
        .single(),
      z.object({ id: z.uuid() }),
    );
    if (!row) {
      throw new ServiceError("database_error");
    }
    return row.id;
  });
}

export async function updateClassSettings(
  teacherId: string,
  classId: string,
  settings: ClassSettings & { active: boolean; revision: number },
) {
  await getTeacherClass(teacherId, classId);
  await callRpc(
    "update_class_settings",
    {
      p_teacher_id: teacherId,
      p_class_id: classId,
      p_expected_revision: settings.revision,
      p_name: settings.name,
      p_pass_score: settings.passScore,
      p_active: settings.active,
      p_capacity: settings.capacity,
      p_meeting_url: settings.meetingUrl || null,
      p_subject: subjectForLanguage(settings.languageTag),
      p_language_tag: settings.languageTag,
    },
    z.number().int(),
  );
}

export async function rotateJoinCode(teacherId: string, classId: string) {
  await getTeacherClass(teacherId, classId);
  await insertWithFreshCode((code) =>
    runMutation(
      createServiceClient()
        .from("classes")
        .update({ join_code: code, join_enabled: true })
        .eq("id", classId)
        .eq("teacher_id", teacherId),
    ),
  );
}

// Leaving keeps every submission and score. left_at hides the class from the learner, frees the
// seat and blocks new attempts; joining again with a valid code clears it (join_class).
async function endEnrollment(classId: string, userId: string) {
  const ended = await selectRows(
    createServiceClient()
      .from("enrollments")
      .update({ left_at: new Date().toISOString() })
      .eq("class_id", classId)
      .eq("user_id", userId)
      .is("left_at", null)
      .select("user_id"),
    z.object({ user_id: z.uuid() }),
  );
  if (!ended.length) {
    throw new ServiceError("not_member");
  }
}

// A self-study class has its owner as the only learner; archiving the class is the way out.
export async function removeClassMember(teacherId: string, classId: string, studentId: string) {
  const classRow = await getTeacherClass(teacherId, classId);
  if (classRow.self_study || studentId === teacherId || !z.uuid().safeParse(studentId).success) {
    throw new ServiceError("not_member");
  }
  await endEnrollment(classId, studentId);
}

export async function leaveClass(userId: string, classId: string) {
  const { classRow } = await requireMembership(userId, classId);
  if (classRow.self_study) {
    throw new ServiceError("not_member");
  }
  await endEnrollment(classId, userId);
}

export async function setJoinEnabled(teacherId: string, classId: string, isEnabled: boolean) {
  await getTeacherClass(teacherId, classId);
  await runMutation(
    createServiceClient()
      .from("classes")
      .update({ join_enabled: isEnabled })
      .eq("id", classId)
      .eq("teacher_id", teacherId),
  );
}

const versionSummarySchema = z.object({
  id: z.uuid(),
  lesson_id: z.string(),
  version_no: z.number().int(),
  title: z.string(),
  published_at: timestamp,
  schema_version: z.string().nullable(),
  language_tag: z.string().nullable(),
});

export interface OwnedLesson {
  id: string;
  title: string;
  courseId: string;
  publishedVersionId: string | null;
  copyAttribution: string | null;
  creationFingerprint: string | null;
  languageTag: ReturnType<typeof lessonLanguage>;
  versions: z.infer<typeof versionSummarySchema>[];
}

export async function listOwnedLessons(teacherId: string): Promise<OwnedLesson[]> {
  const service = createServiceClient();
  const lessons = await selectRows(
    service
      .from("lessons")
      .select(
        "id, title, course_id, order_no, published_version_id, copy_attribution, creation_fingerprint, schema_version:draft_content->>schemaVersion, language_tag:draft_content->context->>languageTag",
      )
      .eq("owner_id", teacherId)
      .is("archived_at", null)
      .order("order_no"),
    z.object({
      id: z.string(),
      title: z.string(),
      course_id: z.string(),
      order_no: z.number().int(),
      published_version_id: z.uuid().nullable(),
      copy_attribution: z.string().nullable(),
      creation_fingerprint: z.string().nullable(),
      schema_version: z.string().nullable(),
      language_tag: z.string().nullable(),
    }),
  );
  if (!lessons.length) {
    return [];
  }
  // Read in pages and chunks: every version of every lesson of a teacher grows past one page.
  const versions = await selectEveryPageIn(
    lessons.map((lesson) => lesson.id),
    (chunk, from, to) =>
      service
        .from("lesson_versions")
        .select(
          "id, lesson_id, version_no, title, published_at, schema_version:content->>schemaVersion, language_tag:content->context->>languageTag",
        )
        .in("lesson_id", chunk)
        .order("version_no", { ascending: false })
        .order("id")
        .range(from, to),
    versionSummarySchema,
  );
  lessons.sort((first, second) =>
    compareLessons(
      { courseId: first.course_id, orderNo: first.order_no, title: first.title },
      { courseId: second.course_id, orderNo: second.order_no, title: second.title },
    ),
  );
  return lessons.map((lesson) => ({
    id: lesson.id,
    title: lesson.title,
    courseId: lesson.course_id,
    publishedVersionId: lesson.published_version_id,
    copyAttribution: lesson.copy_attribution,
    creationFingerprint: lesson.creation_fingerprint,
    languageTag: lessonLanguage(lesson.schema_version, lesson.language_tag),
    versions: versions.filter((version) => version.lesson_id === lesson.id),
  }));
}

// A lesson of a class with the version the class pins, in one read.
const classLessonSchema = z.object({
  class_id: z.uuid(),
  lesson_id: z.string(),
  lesson_version_id: z.uuid(),
  order_no: z.number().int(),
  available_at: timestamp,
  version: z.object({
    version_no: z.number().int(),
    title: z.string(),
    course_id: z.string(),
    lesson_order: z.number().int(),
    first_word: z.unknown(),
    first_grammar: z.unknown(),
  }),
});

export interface ClassLesson {
  lessonId: string;
  versionId: string;
  versionNo: number;
  title: string;
  orderNo: number;
  availableAt: string;
  // A question bank has no words, so flashcards and character practice would open empty.
  hasVocab: boolean;
  // A teaching lesson (words or grammar), a stage of the course map; banks and exams are not.
  isCourseLesson: boolean;
  courseId: string;
  // The lesson's number in its course (Minna 17), which its question tags use.
  lessonOrder: number;
}

function isPresent(value: unknown) {
  return value !== null && value !== undefined;
}

const CLASS_LESSON_COLUMNS =
  "class_id, lesson_id, lesson_version_id, order_no, available_at, version:lesson_versions!inner(version_no, title, course_id, lesson_order:order_no, first_word:content->vocab->0, first_grammar:content->grammar->0)";

function toClassLesson({ version, ...row }: z.infer<typeof classLessonSchema>): ClassLesson {
  return {
    lessonId: row.lesson_id,
    versionId: row.lesson_version_id,
    versionNo: version.version_no,
    title: version.title,
    orderNo: row.order_no,
    availableAt: row.available_at,
    hasVocab: isPresent(version.first_word),
    isCourseLesson: isPresent(version.first_word) || isPresent(version.first_grammar),
    courseId: version.course_id,
    lessonOrder: version.lesson_order,
  };
}

export async function listClassLessons(classId: string): Promise<ClassLesson[]> {
  const rows = await selectRows(
    createServiceClient()
      .from("class_lessons")
      .select(CLASS_LESSON_COLUMNS)
      .eq("class_id", classId)
      .order("order_no"),
    classLessonSchema,
  );
  return rows.map(toClassLesson);
}

/**
 * The lessons of several classes in one read, each class in its own order: a learner in nine
 * classes waited for nine requests where one does.
 */
export async function listClassLessonsByClass(classIds: readonly string[]) {
  const byClass = new Map<string, ClassLesson[]>(classIds.map((id) => [id, []]));
  const rows = await selectEveryPageIn(
    classIds,
    (chunk, from, to) =>
      createServiceClient()
        .from("class_lessons")
        .select(CLASS_LESSON_COLUMNS)
        .in("class_id", chunk)
        .order("class_id")
        .order("order_no")
        .order("lesson_id")
        .range(from, to),
    classLessonSchema,
  );
  for (const row of rows) {
    byClass.get(row.class_id)?.push(toClassLesson(row));
  }
  return byClass;
}

// Lesson versions with at least one listening question, decided by the database (jsonb
// containment) so a class page never downloads every question to show one link.
export async function findListeningVersionIds(versionIds: readonly string[]) {
  if (!versionIds.length) {
    return new Set<string>();
  }
  const service = createServiceClient();
  const byType = (type: string) =>
    selectRows(
      service
        .from("lesson_versions")
        .select("id")
        .in("id", [...versionIds])
        // contains() would send a Postgres array literal; jsonb containment needs JSON text.
        .filter("content->questions", "cs", JSON.stringify([{ type }])),
      z.object({ id: z.uuid() }),
    );
  const [listen, dictation] = await Promise.all([byType("listen"), byType("dictation")]);
  return new Set([...listen, ...dictation].map((row) => row.id));
}

// Lesson versions that are mock exams, told from their first question alone: a class collects exams
// over the months, and reading each one in full only to skip it would slow its page.
export async function findMockExamVersionIds(versionIds: readonly string[]) {
  const rows = await selectRowsIn(
    versionIds,
    (chunk) =>
      createServiceClient()
        .from("lesson_versions")
        .select(
          "id, question_id:content->questions->0->>id, question_tags:content->questions->0->tags",
        )
        .in("id", chunk),
    z.object({
      id: z.uuid(),
      question_id: z.string().nullable(),
      question_tags: z.array(z.string()).nullable(),
    }),
  );
  return new Set(
    rows
      .filter(({ question_id: id, question_tags: tags }) =>
        isMockExamLesson(id === null ? null : { id, tags: tags ?? [] }),
      )
      .map((row) => row.id),
  );
}

export async function setClassLesson(
  teacherId: string,
  input: {
    classId: string;
    lessonId: string;
    versionId: string;
    orderNo: number;
    availableAt: string;
  },
) {
  await callRpc(
    "upsert_class_lesson",
    {
      p_teacher_id: teacherId,
      p_class_id: input.classId,
      p_lesson_id: input.lessonId,
      p_version_id: input.versionId,
      p_order_no: input.orderNo,
      p_available_at: input.availableAt,
    },
    z.unknown(),
  );
}

const joinResultSchema = z
  .array(
    z.object({
      status: z.enum([
        "joined",
        "already_member",
        "invalid_code",
        "rate_limited",
        "not_found",
        "class_full",
        "own_class",
      ]),
      class_id: z.uuid().nullable(),
    }),
  )
  .length(1)
  .transform((rows) => rows[0]);

export async function joinClass(userId: string, code: string) {
  return callRpc("join_class", { p_user_id: userId, p_code: code }, joinResultSchema);
}

export interface JoinPreview {
  classId: string;
  name: string;
  teacherName: string;
  // How the viewer stands with the class, so the invite page answers before a join is tried.
  relation: "guest" | "learner" | "member" | "owner";
}

/**
 * What an invite link shows before joining: the class and its teacher. Anyone holding a code that
 * join_class accepts was meant to see them; an unknown, closed or self-study code shows nothing,
 * as join_class answers all three alike.
 */
export async function previewJoinClass(
  code: string,
  userId: string | null,
): Promise<JoinPreview | null> {
  if (!isJoinCode(code)) {
    return null;
  }
  const service = createServiceClient();
  const row = await selectOptional(
    service
      .from("classes")
      .select("id, name, teacher_id, self_study")
      .eq("join_code", code)
      .eq("join_enabled", true)
      .eq("active", true)
      .maybeSingle(),
    z.object({ id: z.uuid(), name: z.string(), teacher_id: z.uuid(), self_study: z.boolean() }),
  );
  if (!row || row.self_study) {
    return null;
  }
  const [teacher, enrollment] = await Promise.all([
    selectOptional(
      service.from("profiles").select("full_name").eq("id", row.teacher_id).maybeSingle(),
      z.object({ full_name: z.string() }),
    ),
    userId
      ? selectOptional(
          service
            .from("enrollments")
            .select("left_at")
            .eq("class_id", row.id)
            .eq("user_id", userId)
            .maybeSingle(),
          z.object({ left_at: timestamp.nullable() }),
        )
      : null,
  ]);
  let relation: JoinPreview["relation"] = "guest";
  if (userId === row.teacher_id) {
    relation = "owner";
  } else if (enrollment?.left_at === null) {
    relation = "member";
  } else if (userId) {
    relation = "learner";
  }
  return { classId: row.id, name: row.name, teacherName: teacher?.full_name ?? "", relation };
}

/**
 * Whether the person teaches, studies in or self-studies an active Japanese class: the JLPT
 * countdown under the header is for them only, not for guests or Chinese classes.
 */
export async function hasJapaneseClass(userId: string) {
  const service = createServiceClient();
  const [taught, enrollments] = await Promise.all([
    selectRows(
      service
        .from("classes")
        .select("id")
        .eq("teacher_id", userId)
        .eq("subject", "japanese")
        .eq("active", true)
        .limit(1),
      z.object({ id: z.uuid() }),
    ),
    selectRows(
      service.from("enrollments").select("class_id").eq("user_id", userId).is("left_at", null),
      z.object({ class_id: z.uuid() }),
    ),
  ]);
  if (taught.length) {
    return true;
  }
  if (!enrollments.length) {
    return false;
  }
  const studied = await selectRows(
    service
      .from("classes")
      .select("id")
      .in(
        "id",
        enrollments.map((row) => row.class_id),
      )
      .eq("subject", "japanese")
      .eq("active", true)
      .limit(1),
    z.object({ id: z.uuid() }),
  );
  return studied.length > 0;
}

export interface StudentClassSummary {
  id: string;
  name: string;
  teacherName: string;
  isSelfStudy: boolean;
  subject: ClassRow["subject"];
  // The format of the class's daily sets, which names a JLPT level ("jlpt-n4") or none.
  dailyFormat: ClassRow["daily_practice_format"];
  joinedAt: string;
  // Archived by its teacher: listed only where a learner looks back (Tiến độ, mock exam history).
  isArchived: boolean;
}

interface StudentClassOptions {
  includeArchived?: boolean;
}

export async function listStudentClasses(
  userId: string,
  { includeArchived = false }: StudentClassOptions = {},
): Promise<StudentClassSummary[]> {
  const query = createServiceClient()
    .from("enrollments")
    .select(
      `joined_at, class:classes!inner(${CLASS_COLUMNS}, teacher:profiles!classes_teacher_id_fkey(full_name))`,
    )
    .eq("user_id", userId)
    .is("left_at", null)
    .order("joined_at", { ascending: false });
  const rows = await selectRows(
    includeArchived ? query : query.eq("class.active", true),
    z.object({
      joined_at: timestamp,
      class: classRowSchema.extend({ teacher: z.object({ full_name: z.string() }).nullable() }),
    }),
  );
  return rows.map((row) => ({
    id: row.class.id,
    name: row.class.name,
    teacherName: row.class.teacher?.full_name ?? "",
    isSelfStudy: row.class.self_study,
    subject: row.class.subject,
    dailyFormat: row.class.daily_practice_format,
    meetingUrl: row.class.meeting_url,
    joinedAt: row.joined_at,
    isArchived: !row.class.active,
  }));
}

// Membership gate for every learner-facing class read.
export async function requireMembership(userId: string, classId: string) {
  if (!z.uuid().safeParse(classId).success) {
    throw new ServiceError("not_found");
  }
  const enrollment = await selectOptional(
    createServiceClient()
      .from("enrollments")
      .select(`joined_at, class:classes!inner(${CLASS_COLUMNS})`)
      .eq("class_id", classId)
      .eq("user_id", userId)
      .is("left_at", null)
      .maybeSingle(),
    z.object({ joined_at: timestamp, class: classRowSchema }),
  );
  if (!enrollment) {
    throw new ServiceError("not_found");
  }
  return { classRow: enrollment.class, joinedAt: enrollment.joined_at };
}
