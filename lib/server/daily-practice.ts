import "server-only";

import { z } from "zod";

import {
  DAILY_PRACTICE_HISTORY_DAYS,
  daysBefore,
  endOfVietnamDay,
  followClassProgress,
  isDailyQuestionType,
  n3UnitTags,
  openN3UnitTags,
  orderDailySourceLessons,
  questionsForOpenN3Units,
  selectDailyQuestionsWithListeningQuota,
  selectJlptDailyQuestions,
  toVietnamDate,
} from "@/lib/daily-practice";
import { DAILY_FORMATS, dailyFormatLevel } from "@/lib/jlpt-parts";
import { listAssignablePracticeQuestions } from "@/lib/server/assignments";
import { findMockExamVersionIds, getTeacherClass, listClassLessons } from "@/lib/server/classes";
import {
  callRpc,
  createServiceClient,
  describeServiceFailure,
  selectEveryPageIn,
  selectOptional,
  selectRows,
} from "@/lib/server/supabase";

import type { AssignableQuestion } from "@/lib/assignment";
import type { DailyFormat } from "@/lib/jlpt-parts";

// How far back the morning job looks for an open lesson that has choice or fill questions.
const MAX_SOURCE_LESSONS = 20;

// only_exams: the open lessons are all mock exams, which daily practice takes only when picked.
type NoDailySource = "no_lesson" | "only_exams" | "no_questions";

export type DailyPracticeOutcome =
  | { status: "created" | "exists"; assignmentId: string; questionCount: number }
  | { status: "disabled" | NoDailySource };

export type DailyPracticeSource =
  | { status: "found"; lessonId: string; questions: AssignableQuestion[] }
  | { status: NoDailySource };

const classSchema = z.object({
  id: z.uuid(),
  active: z.boolean(),
  daily_practice_size: z.number().int().nullable(),
  daily_listening_count: z.number().int().min(0).max(10).nullable(),
  daily_practice_lesson_id: z.string().nullable(),
  daily_practice_format: z.enum(DAILY_FORMATS),
});

export async function setDailyPractice(
  teacherId: string,
  classId: string,
  size: number | null,
  lessonId: string | null,
  listeningCount: number | null = null,
  format: DailyFormat | null = null,
) {
  await callRpc(
    "set_daily_practice",
    {
      p_teacher_id: teacherId,
      p_class_id: classId,
      p_size: size,
      p_lesson_id: lessonId,
      p_listening_count: listeningCount,
      p_format: format,
    },
    z.unknown(),
  );
}

// Teaching lessons a current learner of the class has started (a saved slide position or a read
// mark) or the class has taught in a logged session: how far the class has really got.
async function listReachedLessonIds(classId: string, lessonIds: readonly string[]) {
  if (!lessonIds.length) {
    return new Set<string>();
  }
  const service = createServiceClient();
  const [members, sessions] = await Promise.all([
    selectRows(
      service.from("enrollments").select("user_id").eq("class_id", classId).is("left_at", null),
      z.object({ user_id: z.uuid() }),
    ),
    selectRows(
      service
        .from("class_sessions")
        .select("lesson_id")
        .eq("class_id", classId)
        .not("lesson_id", "is", null),
      z.object({ lesson_id: z.string() }),
    ),
  ]);
  const reached = new Set(sessions.map((row) => row.lesson_id));
  if (members.length) {
    const progress = await selectRows(
      service
        .from("lesson_progress")
        .select("lesson_id")
        .in(
          "user_id",
          members.map((row) => row.user_id),
        )
        .in("lesson_id", [...lessonIds]),
      z.object({ lesson_id: z.string() }),
    );
    for (const row of progress) {
      reached.add(row.lesson_id);
    }
  }
  return reached;
}

// The pinned lesson is used while it is open and has questions for daily sets. Otherwise the
// newest open lesson with such questions keeps the daily habit going, because the newest lesson
// may still be slides only; teaching lessons beyond the class's progress are skipped, so a
// course opened all at once is practised in step with the learners. Mock exams are skipped too:
// learners should first meet their questions in the exam. Listening questions join in their share
// of the set.
export async function findDailyPracticeSource(
  classId: string,
  pinnedLessonId: string | null,
  now: Date,
): Promise<DailyPracticeSource> {
  const lessons = await listClassLessons(classId);
  const open = lessons.filter((lesson) => Date.parse(lesson.availableAt) <= now.getTime());
  const [reached, examVersions] = await Promise.all([
    listReachedLessonIds(
      classId,
      open.filter((lesson) => lesson.isCourseLesson).map((lesson) => lesson.lessonId),
    ),
    findMockExamVersionIds(
      open.filter((lesson) => !lesson.isCourseLesson).map((lesson) => lesson.versionId),
    ),
  ]);
  const newestFirst = open
    .filter((lesson) => !examVersions.has(lesson.versionId))
    .toSorted(
      (first, second) =>
        Date.parse(second.availableAt) - Date.parse(first.availableAt) ||
        second.orderNo - first.orderNo,
    )
    .map((lesson) => lesson.lessonId);
  const isPinnedOpen = open.some((lesson) => lesson.lessonId === pinnedLessonId);
  const inProgress = followClassProgress(newestFirst, open, reached);
  const candidates = orderDailySourceLessons(
    inProgress.slice(0, MAX_SOURCE_LESSONS),
    isPinnedOpen ? pinnedLessonId : null,
  );
  if (!candidates.length) {
    return { status: open.length ? "only_exams" : "no_lesson" };
  }
  // A bank tagged by unit keeps to the same progress: with all units open at once, learners still on
  // the first one must not get questions of the later ones.
  const openUnits = openN3UnitTags(
    open.filter((lesson) => inProgress.includes(lesson.lessonId)),
    now,
  );
  for (const lessonId of candidates) {
    const questions = (await listAssignablePracticeQuestions(classId, lessonId)).filter(
      (question) => isDailyQuestionType(question.type),
    );
    if (questions.some((question) => n3UnitTags(question.tags).length > 0)) {
      const eligible = questionsForOpenN3Units(questions, openUnits);
      if (eligible.length) {
        return { status: "found", lessonId, questions: eligible };
      }
      if (isPinnedOpen && lessonId === pinnedLessonId) {
        return { status: "no_questions" };
      }
      continue;
    }
    if (questions.length) {
      return { status: "found", lessonId, questions };
    }
  }
  return { status: "no_questions" };
}

async function describeExistingSet(assignmentId: string): Promise<DailyPracticeOutcome> {
  const items = await selectRows(
    createServiceClient()
      .from("assignment_items")
      .select("question_id")
      .eq("assignment_id", assignmentId),
    z.object({ question_id: z.string() }),
  );
  return { status: "exists", assignmentId, questionCount: items.length };
}

interface CreateDailyPracticeOptions {
  // Give the day another set when the teacher has moved the first one to the trash.
  replaceTrashed?: boolean;
}

// Shared by the morning job and the teacher's "today" button; the RPC makes both idempotent.
async function createDailyPractice(
  classId: string,
  now: Date,
  { replaceTrashed = false }: CreateDailyPracticeOptions = {},
): Promise<DailyPracticeOutcome> {
  const service = createServiceClient();
  const practiceDate = toVietnamDate(now);
  const classRow = await selectOptional(
    service
      .from("classes")
      .select(
        "id, active, daily_practice_size, daily_practice_lesson_id, daily_listening_count, daily_practice_format",
      )
      .eq("id", classId)
      .maybeSingle(),
    classSchema,
  );
  if (!classRow?.active || !classRow.daily_practice_size) {
    return { status: "disabled" };
  }
  // Today's run comes first: a retry or a second click returns it even if the open lessons
  // changed since the morning, without reading every lesson's questions again.
  const existing = await selectOptional(
    service
      .from("daily_practice_runs")
      .select("assignment_id, assignment:assignments!inner(status)")
      .eq("class_id", classId)
      .eq("practice_date", practiceDate)
      .maybeSingle(),
    z.object({ assignment_id: z.uuid(), assignment: z.object({ status: z.string() }) }),
  );
  const isReplacing = replaceTrashed && existing?.assignment.status === "deleted";
  if (existing && !isReplacing) {
    return describeExistingSet(existing.assignment_id);
  }
  const source = await findDailyPracticeSource(classId, classRow.daily_practice_lesson_id, now);
  if (source.status !== "found") {
    return { status: source.status };
  }
  const { lessonId, questions } = source;
  // A recent assignment of this lesson counts as use once a learner has opened it, so a set the
  // teacher assigned by hand (such as a day imported from a sheet) is not repeated the next
  // morning. A skipped day uses nothing: its questions stay first in line instead of rotating to
  // the back unseen (27/11/2026, the N4 class had cycled through its bank while doing 3 sets).
  const since = `${daysBefore(practiceDate, DAILY_PRACTICE_HISTORY_DAYS)}T00:00:00+07:00`;
  const published = await selectRows(
    service
      .from("assignments")
      .select("id, published_at")
      .eq("class_id", classId)
      .eq("lesson_id", lessonId)
      .gte("published_at", new Date(since).toISOString()),
    z.object({ id: z.uuid(), published_at: z.iso.datetime({ offset: true }) }),
  );
  const opened = new Set(
    (
      await selectEveryPageIn(
        published.map((row) => row.id),
        (chunk, from, to) =>
          service
            .from("submissions")
            .select("assignment_id")
            .in("assignment_id", chunk)
            .order("id")
            .range(from, to),
        z.object({ assignment_id: z.uuid() }),
      )
    ).map((row) => row.assignment_id),
  );
  const recent = published.filter((row) => opened.has(row.id));
  // Two weeks of 70-question days is close to the API's 1000-row page, so the items are read in
  // pages: a cut-off list would make recent questions look unused and repeat them.
  const items = await selectEveryPageIn(
    recent.map((row) => row.id),
    (chunk, from, to) =>
      service
        .from("assignment_items")
        .select("assignment_id, question_id")
        .in("assignment_id", chunk)
        .order("assignment_id")
        .order("position")
        .range(from, to),
    z.object({ assignment_id: z.uuid(), question_id: z.string() }),
  );
  const publishedDays = new Map(
    recent.map((row) => [row.id, toVietnamDate(new Date(row.published_at))]),
  );
  const uses = items.map((item) => ({
    questionId: item.question_id,
    practiceDate: publishedDays.get(item.assignment_id) ?? "",
  }));
  const candidates = questions.map((question) => ({
    id: question.id,
    type: question.type,
    tags: question.tags,
    group: question.passage,
  }));
  const seed = `${classId}:${practiceDate}`;
  const level = dailyFormatLevel(classRow.daily_practice_format);
  // A JLPT class gets the test's parts in order; otherwise kinds (the sheet's "Dạng bài", kanji,
  // choice or fill) keep their share of each day's set.
  const questionIds = level
    ? selectJlptDailyQuestions(
        candidates,
        uses,
        classRow.daily_practice_size,
        seed,
        level,
        classRow.daily_listening_count,
      )
    : selectDailyQuestionsWithListeningQuota(
        candidates,
        uses,
        classRow.daily_practice_size,
        seed,
        classRow.daily_listening_count,
      );
  const assignmentId = await callRpc(
    "publish_daily_practice",
    {
      p_class_id: classId,
      p_practice_date: practiceDate,
      p_lesson_id: lessonId,
      p_question_ids: questionIds,
      p_due_at: endOfVietnamDay(practiceDate),
    },
    z.uuid(),
  );
  // A database without migration 20261230044551 hands back the set in the trash: nothing was given.
  if (assignmentId === existing?.assignment_id) {
    return describeExistingSet(assignmentId);
  }
  return { status: "created", assignmentId, questionCount: questionIds.length };
}

// Only the button replaces a set in the trash: the morning job leaves a day the teacher cleared.
export async function createTodayPractice(teacherId: string, classId: string, now: Date) {
  await getTeacherClass(teacherId, classId);
  return createDailyPractice(classId, now, { replaceTrashed: true });
}

// The service error code (for example class_not_found for a suspended teacher) says what to fix.
// One failing class must not stop the others; the summary only counts outcomes.
export async function runDailyPractice(now: Date) {
  const classes = await selectRows(
    createServiceClient()
      .from("classes")
      .select("id")
      .eq("active", true)
      .not("daily_practice_size", "is", null),
    z.object({ id: z.uuid() }),
  );
  const summary = { created: 0, exists: 0, skipped: 0, failed: 0 };
  for (const item of classes) {
    try {
      const outcome = await createDailyPractice(item.id, now);
      if (outcome.status === "created" || outcome.status === "exists") {
        summary[outcome.status] += 1;
      } else {
        summary.skipped += 1;
      }
    } catch (error) {
      summary.failed += 1;
      console.error("Daily practice failed", item.id, describeServiceFailure(error));
    }
  }
  return summary;
}
