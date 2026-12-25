import "server-only";

import { cache } from "react";
import { z } from "zod";

import {
  ASSIGNMENT_MODES,
  assignmentSettingsSchema,
  describeCorrectAnswer,
  describeRawAnswer,
  EMPTY_DRAFT,
  FEEDBACK_POLICIES,
  getDeadlineState,
  isAssignableQuestion,
  isFeedbackAvailable,
  isListeningQuestion,
  parseSnapshotQuestion,
  parseAttemptDraft,
  toAttemptItems,
  toQuestionView,
  toStoredRawAnswer,
  toTestQuestions,
} from "@/lib/assignment";
import { isTypedQuestion } from "@/lib/answer-variants";
import { describeParticleSlip, gradeAttempt } from "@/lib/grading/grade";
import { isBlankAnswer } from "@/lib/grading/raw-answer";
import { grammarRefs } from "@/lib/grammar-links";
import { answerSecondsFor, examBookletPrompts } from "@/lib/exam-listening";
import { isPauseLockedAt } from "@/lib/exam-pause";
import { lockExamSections } from "@/lib/exam-sections";
import {
  EXAM_CLOSE_GRACE_MS,
  examClockNow,
  isExamTimeUp,
  JLPT_EXAM_MAX_LISTENS,
  jlptScoreSectionOf,
  jlptSectionOf,
  planExamPacing,
  planStudyPacing,
} from "@/lib/jlpt";
import { asksLikeJlptTest, dailyFormatLevel } from "@/lib/jlpt-parts";
import { questionSchema } from "@/lib/lesson-schema";
import {
  EXAM_COLUMNS,
  examColumnsSchema,
  listAssignmentExams,
  toAssignmentExam,
} from "@/lib/server/assignment-exams";
import { getTeacherClass, requireMembership } from "@/lib/server/classes";
import {
  callReadRpc,
  callRpc,
  createServiceClient,
  describeServiceFailure,
  selectEveryPageIn,
  selectOptional,
  selectRows,
  selectRowsIn,
  ServiceError,
} from "@/lib/server/supabase";
import { createSchedulerState, SCHEDULER_VERSION } from "@/lib/srs";

import type {
  AssignableQuestion,
  AssignmentMode,
  AttemptDraft,
  AttemptItem,
  FeedbackPolicy,
  QuestionView,
  TestQuestionInput,
} from "@/lib/assignment";
import type { JlptLevel, JlptSection } from "@/lib/jlpt";
import type { JlptScoreSection } from "@/lib/jlpt-parts";
import type { ScoredAttempt } from "@/lib/practice-progress";
import type { AssignmentExam } from "@/lib/server/assignment-exams";

const timestamp = z.iso.datetime({ offset: true });

const assignmentRowSchema = z.object({
  id: z.uuid(),
  class_id: z.uuid(),
  lesson_id: z.string(),
  lesson_version_id: z.uuid(),
  title: z.string(),
  mode: z.enum(ASSIGNMENT_MODES),
  status: z.enum(["draft", "published", "closed"]),
  due_at: timestamp.nullable(),
  allow_late: z.boolean(),
  pass_score: z.number().int(),
  max_attempts: z.number().int(),
  feedback_policy: z.enum(FEEDBACK_POLICIES),
  published_at: timestamp.nullable(),
  ...examColumnsSchema.shape,
});

// What a class sees: not a draft, and not in the trash (migration 20261217120000).
export const GIVEN_STATUSES = ["published", "closed"] as const;

const ASSIGNMENT_COLUMNS = `id, class_id, lesson_id, lesson_version_id, title, mode, status, due_at, allow_late, pass_score, max_attempts, feedback_policy, published_at, ${EXAM_COLUMNS}`;

const submissionRowSchema = z.object({
  id: z.uuid(),
  assignment_id: z.uuid(),
  user_id: z.uuid(),
  attempt_no: z.number().int(),
  status: z.enum(["in_progress", "submitted"]),
  draft_answers: z.unknown(),
  draft_revision: z.number().int(),
  score: z.number().int().nullable(),
  max_score: z.number().int().nullable(),
  passed: z.boolean().nullable(),
  is_late: z.boolean().nullable(),
  started_at: timestamp,
  // A timed exam whose clock is stopped (supabase/migrations/20261203090000_exam_pause.sql).
  paused_at: timestamp.nullable(),
  last_saved_at: timestamp,
  submitted_at: timestamp.nullable(),
});

const SUBMISSION_COLUMNS =
  "id, assignment_id, user_id, attempt_no, status, draft_answers, draft_revision, score, max_score, passed, is_late, started_at, paused_at, last_saved_at, submitted_at";

export interface Assignment {
  id: string;
  classId: string;
  lessonId: string;
  lessonVersionId: string;
  title: string;
  mode: AssignmentMode;
  status: "published" | "closed";
  dueAt: string | null;
  allowLate: boolean;
  passScore: number;
  maxAttempts: number;
  feedbackPolicy: FeedbackPolicy;
  publishedAt: string;
  // A JLPT mock exam: level and time limit per attempt (assignment_exams); null otherwise.
  exam: AssignmentExam | null;
}

export interface Attempt {
  id: string;
  attemptNo: number;
  status: "in_progress" | "submitted";
  revision: number;
  rawDraft: unknown;
  score: number | null;
  maxScore: number | null;
  passed: boolean | null;
  isLate: boolean | null;
  startedAt: string;
  // Set while the learner has stopped the exam's clock; startedAt is moved on when they resume.
  pausedAt: string | null;
  savedAt: string;
  submittedAt: string | null;
}

function toAssignment(row: z.infer<typeof assignmentRowSchema>): Assignment {
  if (row.status === "draft" || !row.published_at) {
    throw new ServiceError("not_found");
  }
  return {
    id: row.id,
    classId: row.class_id,
    lessonId: row.lesson_id,
    lessonVersionId: row.lesson_version_id,
    title: row.title,
    mode: row.mode,
    status: row.status,
    dueAt: row.due_at,
    allowLate: row.allow_late,
    passScore: row.pass_score,
    maxAttempts: row.max_attempts,
    feedbackPolicy: row.feedback_policy,
    publishedAt: row.published_at,
    exam: toAssignmentExam(row.assignment_exams),
  };
}

function toAttempt(row: z.infer<typeof submissionRowSchema>): Attempt {
  return {
    id: row.id,
    attemptNo: row.attempt_no,
    status: row.status,
    revision: row.draft_revision,
    rawDraft: row.draft_answers,
    score: row.score,
    maxScore: row.max_score,
    passed: row.passed,
    isLate: row.is_late,
    startedAt: row.started_at,
    pausedAt: row.paused_at,
    savedAt: row.last_saved_at,
    submittedAt: row.submitted_at,
  };
}

export async function loadAssignment(assignmentId: string) {
  if (!z.uuid().safeParse(assignmentId).success) {
    throw new ServiceError("not_found");
  }
  const row = await selectOptional(
    createServiceClient()
      .from("assignments")
      .select(ASSIGNMENT_COLUMNS)
      .eq("id", assignmentId)
      .in("status", GIVEN_STATUSES)
      .maybeSingle(),
    assignmentRowSchema,
  );
  if (!row) {
    throw new ServiceError("not_found");
  }
  return toAssignment(row);
}

// A teacher's start page asks for every class at once: the ids go in chunks (one long filter
// overflowed the request) and each chunk a page at a time, so years of daily sets are not cut at
// the 1000-row cap.
export async function listClassAssignments(classIds: readonly string[]) {
  if (!classIds.length) {
    return [];
  }
  const rows = await selectEveryPageIn(
    classIds,
    (chunk, from, to) =>
      createServiceClient()
        .from("assignments")
        .select(ASSIGNMENT_COLUMNS)
        .in("class_id", chunk)
        .in("status", GIVEN_STATUSES)
        .order("published_at", { ascending: false })
        .order("id")
        .range(from, to),
    assignmentRowSchema,
  );
  // Chunks come back one after another; newest first across all of them.
  const publishedTime = (row: (typeof rows)[number]) => Date.parse(row.published_at ?? "") || 0;
  const newestFirst = rows.toSorted(
    (first, second) => publishedTime(second) - publishedTime(first),
  );
  return newestFirst.map(toAssignment);
}

// Published or closed assignments by ID, in chunks so a long daily history stays one URL each.
export async function listAssignmentsByIds(assignmentIds: readonly string[]) {
  const rows = await selectRowsIn(
    assignmentIds,
    (chunk) =>
      createServiceClient()
        .from("assignments")
        .select(ASSIGNMENT_COLUMNS)
        .in("id", chunk)
        .in("status", GIVEN_STATUSES),
    assignmentRowSchema,
  );
  return rows.map(toAssignment);
}

// `fresh` as in listUserAttempts: without it a second read in the same render repeats the first.
export async function loadAssignmentItems(
  assignmentId: string,
  fresh = false,
): Promise<AssignableQuestion[]> {
  const query = createServiceClient()
    .from("assignment_items")
    .select("question_id, position, question_snapshot")
    .eq("assignment_id", assignmentId)
    .order("position");
  const rows = await selectRows(
    fresh ? query.abortSignal(new AbortController().signal) : query,
    z.object({
      question_id: z.string(),
      position: z.number().int(),
      question_snapshot: z.unknown(),
    }),
  );
  return rows.map((row) => parseSnapshotQuestion(row.question_snapshot));
}

// A class with daily practice gains an assignment a day, so the IDs are read in chunks and the
// attempts sorted again afterwards. `fresh` reads again after a write in the same render: Next.js
// hands an identical GET the response of the first one, so without a signal of its own the read
// after a hand-in returned the attempt still open (30/11/2026: "Hết giờ, xem kết quả" opened a
// result page saying nothing was handed in).
export async function listUserAttempts(
  userId: string,
  assignmentIds: readonly string[],
  { fresh = false }: { fresh?: boolean } = {},
) {
  const rows = await selectRowsIn(
    assignmentIds,
    (chunk) => {
      const query = createServiceClient()
        .from("submissions")
        .select(SUBMISSION_COLUMNS)
        .eq("user_id", userId)
        .in("assignment_id", chunk);
      return fresh ? query.abortSignal(new AbortController().signal) : query;
    },
    submissionRowSchema,
  );
  return rows
    .sort((first, second) => first.attempt_no - second.attempt_no)
    .map((row) => ({ assignmentId: row.assignment_id, ...toAttempt(row) }));
}

// Assignments read only what they use from a lesson version. Parsing the whole lesson for the
// reader would also demand slides, vocabulary and every other part, so one version the reader
// refuses (on 05/11/2026 a version with no slides) took down the assignment page of every
// learner whose assignment came from it.
async function loadVersionTitle(versionId: string) {
  const row = await selectOptional(
    createServiceClient().from("lesson_versions").select("title").eq("id", versionId).maybeSingle(),
    z.object({ title: z.string() }),
  );
  if (!row) {
    throw new ServiceError("not_found");
  }
  return row.title;
}

// A published version never changes, so one request reads each version's questions once.
const loadVersionQuestions = cache(async (versionId: string) => {
  const row = await selectOptional(
    createServiceClient()
      .from("lesson_versions")
      .select("questions:content->questions")
      .eq("id", versionId)
      .maybeSingle(),
    // v1 and v2 lessons publish questions with the same contract.
    z.object({ questions: z.array(questionSchema) }),
  );
  if (!row) {
    throw new ServiceError("not_found");
  }
  return row.questions;
});

async function loadPinnedVersionId(classId: string, lessonId: string) {
  const row = await selectOptional(
    createServiceClient()
      .from("class_lessons")
      .select("lesson_version_id, available_at")
      .eq("class_id", classId)
      .eq("lesson_id", lessonId)
      .maybeSingle(),
    z.object({ lesson_version_id: z.uuid(), available_at: timestamp }),
  );
  if (!row) {
    throw new ServiceError("lesson_not_in_class");
  }
  return row;
}

// Every question of the version pinned for the class, keys included: for server-side use only.
export async function loadPinnedLessonQuestions(classId: string, lessonId: string) {
  const pinned = await loadPinnedVersionId(classId, lessonId);
  return {
    versionId: pinned.lesson_version_id,
    questions: await loadVersionQuestions(pinned.lesson_version_id),
  };
}

// Practice questions that can be assigned from the version currently pinned for the class.
export async function listAssignablePracticeQuestions(classId: string, lessonId: string) {
  const pinned = await loadPinnedVersionId(classId, lessonId);
  return listVersionPracticeQuestions(pinned.lesson_version_id);
}

// The same questions when the caller already knows the pinned version (listClassLessons).
export async function listVersionPracticeQuestions(versionId: string) {
  return (await loadVersionQuestions(versionId)).filter(isAssignableQuestion);
}

// The questions a mock exam may take from a bank: every one asked as the real JLPT asks it. The
// exam library, its prints and the published exam all read this, so a print matches the exam.
export async function listExamQuestions(classId: string, lessonId: string) {
  const pinned = await loadPinnedVersionId(classId, lessonId);
  return listVersionExamQuestions(pinned.lesson_version_id);
}

// The same questions when the caller already knows the pinned version (listClassLessons).
export async function listVersionExamQuestions(versionId: string) {
  return (await loadVersionQuestions(versionId))
    .filter(isAssignableQuestion)
    .filter(asksLikeJlptTest);
}

export interface PublishAssignmentInput {
  classId: string;
  lessonId: string;
  settings: unknown;
  practiceQuestionIds: string[];
  testQuestions: TestQuestionInput[];
}

export async function publishAssignment(teacherId: string, input: PublishAssignmentInput) {
  const classRow = await getTeacherClass(teacherId, input.classId);
  const settings = assignmentSettingsSchema.parse(input.settings);
  let practiceQuestionIds: string[] = [];
  let testQuestions: AssignableQuestion[] | null = null;
  if (settings.mode === "practice") {
    const available = await listAssignablePracticeQuestions(input.classId, input.lessonId);
    practiceQuestionIds = [...new Set(input.practiceQuestionIds)];
    if (
      !practiceQuestionIds.length ||
      practiceQuestionIds.some((id) => !available.some((question) => question.id === id))
    ) {
      throw new ServiceError("invalid_items");
    }
  } else {
    testQuestions = toTestQuestions(input.testQuestions, classRow.language_tag);
    if (!testQuestions.length) {
      throw new ServiceError("invalid_items");
    }
  }
  return callRpc(
    "publish_assignment",
    {
      p_teacher_id: teacherId,
      p_class_id: input.classId,
      p_lesson_id: input.lessonId,
      p_title: settings.title,
      p_mode: settings.mode,
      p_due_at: settings.dueAt,
      p_allow_late: settings.allowLate,
      p_pass_score: settings.passScore,
      p_max_attempts: settings.maxAttempts,
      p_feedback_policy: settings.feedbackPolicy,
      p_practice_question_ids: practiceQuestionIds,
      p_test_questions: testQuestions,
    },
    z.uuid(),
  );
}

export interface OpenAttemptView {
  submissionId: string;
  attemptNo: number;
  revision: number;
  startedAt: string;
  // The clock is stopped: the page shows no questions until the learner resumes.
  pausedAt: string | null;
  savedAt: string;
  draft: AttemptDraft;
  items: AttemptItem[];
  // A mock exam, or practice in a JLPT-format class: the JLPT section of each item, in order,
  // for the page's pacing guide.
  sections: (JlptSection | null)[] | null;
  // Practice in a JLPT-format class: the level whose real test times the study clock.
  studyLevel: JlptLevel | null;
  // A mock exam: the seconds to mark each listening answer before the next clip starts.
  answerSeconds: Record<string, number> | null;
}

export interface StudentAssignmentView {
  assignment: Assignment;
  className: string;
  lessonTitle: string;
  availableAt: string;
  isClassActive: boolean;
  attempts: Attempt[];
  openAttempt: OpenAttemptView | null;
  questionCount: number;
  totalPoints: number;
  // A mock exam: the JLPT section of each question, so the start page can list its timed parts.
  examSections: (JlptSection | null)[] | null;
  // The learner owns the class (a self-study class), so they may reopen a finished exam.
  isClassOwner: boolean;
}

function parseStoredDraft(items: readonly AssignableQuestion[], value: unknown) {
  try {
    return parseAttemptDraft(items.map(toQuestionView), value);
  } catch {
    return EMPTY_DRAFT;
  }
}

type UserAttempt = Awaited<ReturnType<typeof listUserAttempts>>[number];

/**
 * An attempt left open past its end (a mock exam's time limit, or a deadline that refuses late
 * work) is handed in when its page opens, with the answers the server saved by then, instead of
 * waiting for the morning job: until then the learner would only meet a locked attempt and "Quá
 * hạn". submit_expired_attempt re-checks every condition and leaves anything else alone.
 */
// A mock exam prints its listening questions as the real booklet does: the number and the
// もんだい's instruction, the question itself left to the clip (lib/exam-listening.ts).
function withExamBooklet(
  questions: readonly AssignableQuestion[],
  items: AttemptItem[],
): AttemptItem[] {
  const booklet = examBookletPrompts(
    questions.map((question) => ({
      type: question.type,
      tags: question.tags,
      prompt: question.prompt,
      transcript: question.type === "listen" ? question.transcript : null,
    })),
  );
  return items.map((item, index) => {
    const page = booklet[index];
    if (!page) {
      return item;
    }
    return {
      ...item,
      view: {
        ...item.view,
        prompt: page.prompt,
        ...(page.instruction ? { instruction: page.instruction } : {}),
      },
    };
  });
}

async function handInEndedAttempt(
  userId: string,
  assignment: Assignment,
  attempts: UserAttempt[],
  items: readonly AssignableQuestion[] | null,
  now: Date,
) {
  const open = attempts.find((attempt) => attempt.status === "in_progress");
  if (!open) {
    return attempts;
  }
  // A paused exam's clock stands still, so its own time never runs out; its deadline still does.
  const isTimeUp = Boolean(
    assignment.exam &&
    isExamTimeUp(
      open.startedAt,
      assignment.exam.timeLimitMinutes,
      examClockNow(open.pausedAt, now),
    ),
  );
  const isPastDue = getDeadlineState(assignment.dueAt, assignment.allowLate, now) === "past_due";
  if (!isTimeUp && !isPastDue) {
    return attempts;
  }
  try {
    await handInExpiredAttempt(
      {
        submission_id: open.id,
        assignment_id: assignment.id,
        draft_revision: open.revision,
        draft_answers: open.rawDraft,
      },
      items ?? (await loadAssignmentItems(assignment.id)),
      now,
    );
  } catch (error) {
    console.error("Ended attempt was not handed in", open.id, describeServiceFailure(error));
  }
  return listUserAttempts(userId, [assignment.id], { fresh: true });
}

export async function getStudentAssignment(
  userId: string,
  assignmentId: string,
): Promise<StudentAssignmentView> {
  const assignment = await loadAssignment(assignmentId);
  const { classRow } = await requireMembership(userId, assignment.classId);
  const [pinned, lessonTitle, loadedAttempts, items] = await Promise.all([
    loadPinnedVersionId(assignment.classId, assignment.lessonId),
    loadVersionTitle(assignment.lessonVersionId),
    listUserAttempts(userId, [assignment.id]),
    loadAssignmentItems(assignment.id),
  ]);
  const attempts = await handInEndedAttempt(userId, assignment, loadedAttempts, items, new Date());
  const open = attempts.find((attempt) => attempt.status === "in_progress");
  // Practice in a class that takes JLPT-format daily sets gets a study clock (no limit).
  const studyLevel =
    !assignment.exam && assignment.mode === "practice"
      ? dailyFormatLevel(classRow.daily_practice_format)
      : null;
  return {
    assignment,
    className: classRow.name,
    lessonTitle,
    availableAt: pinned.available_at,
    isClassActive: classRow.active,
    attempts,
    openAttempt: open
      ? {
          submissionId: open.id,
          attemptNo: open.attemptNo,
          revision: open.revision,
          startedAt: open.startedAt,
          pausedAt: open.pausedAt,
          savedAt: open.savedAt,
          draft: parseStoredDraft(items, open.rawDraft),
          items: assignment.exam
            ? withExamBooklet(items, toAttemptItems(items, assignment.mode, JLPT_EXAM_MAX_LISTENS))
            : toAttemptItems(items, assignment.mode, null),
          sections: assignment.exam || studyLevel ? items.map((item) => jlptSectionOf(item)) : null,
          studyLevel,
          answerSeconds: assignment.exam
            ? Object.fromEntries(
                items
                  .filter((item) => item.type === "listen")
                  .map((item) => [item.id, answerSecondsFor(item)]),
              )
            : null,
        }
      : null,
    questionCount: items.length,
    totalPoints: items.reduce((total, item) => total + item.points, 0),
    examSections: assignment.exam ? items.map((item) => jlptSectionOf(item)) : null,
    isClassOwner: classRow.teacher_id === userId,
  };
}

const startResultSchema = z
  .array(
    z.object({
      status: z.enum([
        "started",
        "resumed",
        "not_found",
        "not_available",
        "closed",
        "past_due",
        "no_attempts_left",
      ]),
      submission_id: z.uuid().nullable(),
    }),
  )
  .length(1)
  .transform((rows) => rows[0]);

export async function startAttempt(userId: string, assignmentId: string) {
  if (!z.uuid().safeParse(assignmentId).success) {
    return { status: "not_found" as const, submission_id: null };
  }
  return callRpc(
    "start_attempt",
    { p_user_id: userId, p_assignment_id: assignmentId },
    startResultSchema,
  );
}

const pauseResultSchema = z
  .array(
    z.object({
      status: z.enum([
        "paused",
        "resumed",
        "not_paused",
        "not_exam",
        "submitted",
        "closed",
        "past_due",
        "not_found",
      ]),
    }),
  )
  .length(1)
  .transform((rows) => rows[0]);

/**
 * Stops the clock of the learner's open exam attempt (pause_attempt). The page saves the draft
 * first: while paused the server refuses saves, and the page shows no questions. The listening
 * section of an exam taken section by section cannot be paused: its recording runs straight
 * through as in the exam room, so the answer is `listening` and the clock keeps running.
 */
export async function pauseAttempt(userId: string, submissionId: string) {
  if (!z.uuid().safeParse(submissionId).success) {
    return { status: "not_found" as const };
  }
  const submission = await loadOwnedSubmission(userId, submissionId);
  if (
    submission.status === "in_progress" &&
    !submission.paused_at &&
    (await isInListeningSection(submission, new Date()))
  ) {
    return { status: "listening" as const };
  }
  return callRpc(
    "pause_attempt",
    { p_user_id: userId, p_submission_id: submissionId },
    pauseResultSchema,
  );
}

async function isInListeningSection(submission: SubmissionRow, now: Date) {
  const exam = (await listAssignmentExams([submission.assignment_id])).get(
    submission.assignment_id,
  );
  if (!exam) {
    return false;
  }
  const items = await loadAssignmentItems(submission.assignment_id);
  return isPauseLockedAt({
    pacing: planExamPacing(
      exam.level,
      exam.timeLimitMinutes,
      items.map((item) => jlptSectionOf(item)),
      submission.started_at,
    ),
    startedAt: submission.started_at,
    finishedAt: parseStoredDraft(items, submission.draft_answers).finishedSections,
    limitMinutes: exam.timeLimitMinutes,
    at: now,
  });
}

/** Starts the paused clock again where it stopped (resume_attempt moves the attempt's start on). */
export async function resumeAttempt(userId: string, submissionId: string) {
  if (!z.uuid().safeParse(submissionId).success) {
    return { status: "not_found" as const };
  }
  return callRpc(
    "resume_attempt",
    { p_user_id: userId, p_submission_id: submissionId },
    pauseResultSchema,
  );
}

async function loadOwnedSubmission(userId: string, submissionId: string) {
  if (!z.uuid().safeParse(submissionId).success) {
    throw new ServiceError("not_found");
  }
  const row = await selectOptional(
    createServiceClient()
      .from("submissions")
      .select(SUBMISSION_COLUMNS)
      .eq("id", submissionId)
      .eq("user_id", userId)
      .maybeSingle(),
    submissionRowSchema,
  );
  if (!row) {
    throw new ServiceError("not_found");
  }
  return row;
}

function parseIncomingDraft(items: readonly AssignableQuestion[], value: unknown) {
  try {
    return parseAttemptDraft(items.map(toQuestionView), value);
  } catch {
    throw new ServiceError("invalid_draft");
  }
}

type SubmissionRow = Awaited<ReturnType<typeof loadOwnedSubmission>>;

/**
 * A mock exam taken section by section keeps the saved answers of every section that has closed
 * or not opened yet, whatever the page sends (lib/exam-sections.ts).
 */
async function keepClosedSections(
  submission: SubmissionRow,
  items: readonly AssignableQuestion[],
  draft: AttemptDraft,
  now: Date,
) {
  const exam = (await listAssignmentExams([submission.assignment_id])).get(
    submission.assignment_id,
  );
  if (!exam) {
    return draft;
  }
  return lockExamSections({
    pacing: planExamPacing(
      exam.level,
      exam.timeLimitMinutes,
      items.map((item) => jlptSectionOf(item)),
      submission.started_at,
    ),
    startedAt: submission.started_at,
    questionIds: items.map((item) => item.id),
    stored: parseStoredDraft(items, submission.draft_answers),
    incoming: draft,
    now,
    graceMs: EXAM_CLOSE_GRACE_MS,
  });
}

const saveResultSchema = z
  .array(
    z.object({
      status: z.enum([
        "saved",
        "conflict",
        "submitted",
        "closed",
        "past_due",
        "paused",
        "not_found",
      ]),
      revision: z.number().int().nullable(),
      saved_at: timestamp.nullable(),
    }),
  )
  .length(1)
  .transform((rows) => rows[0]);

export async function saveAttemptDraft(
  userId: string,
  submissionId: string,
  revision: number,
  rawDraft: unknown,
) {
  const submission = await loadOwnedSubmission(userId, submissionId);
  const items = await loadAssignmentItems(submission.assignment_id);
  const draft = await keepClosedSections(
    submission,
    items,
    parseIncomingDraft(items, rawDraft),
    new Date(),
  );
  const result = await callRpc(
    "save_attempt_draft",
    {
      p_user_id: userId,
      p_submission_id: submissionId,
      p_expected_revision: revision,
      p_draft: draft,
    },
    saveResultSchema,
  );
  if (result.status !== "conflict") {
    return { ...result, draft: null };
  }
  const current = await loadOwnedSubmission(userId, submissionId);
  return { ...result, draft: parseStoredDraft(items, current.draft_answers) };
}

const submitResultSchema = z
  .array(
    z.object({
      status: z.enum([
        "submitted",
        "already_submitted",
        "conflict",
        "closed",
        "past_due",
        "paused",
        "not_found",
        "answers_changed",
        "invalid_results",
      ]),
    }),
  )
  .length(1)
  .transform((rows) => rows[0]);

// Accepting an answer is a rare click by one teacher: grading again once is normally enough.
const GRADING_ROUNDS = 3;

/** Grades as submit_attempt and submit_expired_attempt store them, one entry per question. */
function toStoredResults(
  items: readonly AssignableQuestion[],
  grade: ReturnType<typeof gradeAttempt>,
  draft: AttemptDraft,
) {
  const answerCounts = new Map(
    items.filter(isTypedQuestion).map((item) => [item.id, item.answer.length]),
  );
  return grade.results.map((item) => ({
    question_id: item.questionId,
    raw: item.raw,
    is_correct: item.isCorrect,
    points_earned: item.pointsEarned,
    listen_count: draft.listens[item.questionId] ?? 0,
    // How many answers the typed question had here: the database sends the attempt back when the
    // teacher has accepted one more since.
    ...(answerCounts.has(item.questionId)
      ? { answer_count: answerCounts.get(item.questionId) }
      : {}),
  }));
}

export async function submitAttempt(
  userId: string,
  submissionId: string,
  revision: number,
  rawDraft: unknown,
) {
  for (let round = 1; round <= GRADING_ROUNDS; round += 1) {
    const result = await gradeAndSubmit(userId, submissionId, revision, rawDraft);
    if (result.status !== "answers_changed") {
      return { ...result, status: result.status };
    }
  }
  throw new ServiceError("answers_changed");
}

async function gradeAndSubmit(
  userId: string,
  submissionId: string,
  revision: number,
  rawDraft: unknown,
) {
  const submission = await loadOwnedSubmission(userId, submissionId);
  if (submission.status === "submitted") {
    return { status: "already_submitted" as const, assignmentId: submission.assignment_id };
  }
  const items = await loadAssignmentItems(submission.assignment_id, true);
  const draft = await keepClosedSections(
    submission,
    items,
    parseIncomingDraft(items, rawDraft),
    new Date(),
  );
  // Scores are always recomputed on the server from raw answers and the immutable snapshot.
  const grade = gradeAttempt(items, draft.answers);
  const result = await callRpc(
    "submit_attempt",
    {
      p_user_id: userId,
      p_submission_id: submissionId,
      p_expected_revision: revision,
      p_draft: draft,
      p_results: toStoredResults(items, grade, draft),
      p_score: grade.score,
      p_max_score: grade.maxScore,
      p_mistake_state: createSchedulerState(new Date()),
      p_scheduler_version: SCHEDULER_VERSION,
    },
    submitResultSchema,
  );
  if (result.status === "invalid_results") {
    throw new ServiceError("invalid_results");
  }
  return { status: result.status, assignmentId: submission.assignment_id };
}

// One morning run hands in at most this many attempts and stops starting new ones after the
// budget, inside the cron route's limit; anything left waits for the next morning.
const EXPIRED_ATTEMPT_BATCH = 200;
const EXPIRED_RUN_BUDGET_MS = 30_000;

const expiredAttemptSchema = z.array(
  z.object({
    submission_id: z.string(),
    assignment_id: z.string(),
    draft_revision: z.number().int(),
    draft_answers: z.unknown(),
  }),
);

const expiredSubmitSchema = z
  .array(
    z.object({
      status: z.enum([
        "submitted",
        "already_submitted",
        "not_expired",
        "conflict",
        "not_found",
        "answers_changed",
        "invalid_results",
      ]),
    }),
  )
  .length(1)
  .transform((rows) => rows[0]);

type ExpiredAttempt = z.infer<typeof expiredAttemptSchema>[number];

/**
 * Grades the answers the server saved for one attempt that can no longer be submitted and hands
 * it in through submit_expired_attempt, which checks again under a row lock that the attempt is
 * really closed. Returns that function's status.
 */
async function gradeAndHandIn(
  attempt: ExpiredAttempt,
  items: readonly AssignableQuestion[],
  now: Date,
) {
  // A stored draft that no longer parses is not handed in as an empty, zero-score attempt.
  const draft = parseIncomingDraft(items, attempt.draft_answers);
  const grade = gradeAttempt(items, draft.answers);
  const result = await callRpc(
    "submit_expired_attempt",
    {
      p_submission_id: attempt.submission_id,
      p_expected_revision: attempt.draft_revision,
      p_results: toStoredResults(items, grade, draft),
      p_score: grade.score,
      p_max_score: grade.maxScore,
      p_mistake_state: createSchedulerState(now),
      p_scheduler_version: SCHEDULER_VERSION,
    },
    expiredSubmitSchema,
  );
  if (result.status === "invalid_results") {
    throw new ServiceError("invalid_results");
  }
  return result.status;
}

async function handInExpiredAttempt(
  attempt: ExpiredAttempt,
  items: readonly AssignableQuestion[],
  now: Date,
) {
  let status = await gradeAndHandIn(attempt, items, now);
  for (let round = 2; status === "answers_changed" && round <= GRADING_ROUNDS; round += 1) {
    status = await gradeAndHandIn(
      attempt,
      await loadAssignmentItems(attempt.assignment_id, true),
      now,
    );
  }
  return status;
}

/**
 * Hands in attempts still open after a deadline that refuses late work, or after the time limit
 * of a mock exam (the learner closed the page), grading the answers the server saved by then.
 * The database picks only attempts the learner can no longer submit and leaves a retake alone
 * when an earlier attempt was submitted. One failing attempt never stops the others.
 */
export async function submitExpiredAttempts(now = new Date()) {
  const deadline = now.getTime() + EXPIRED_RUN_BUDGET_MS;
  const attempts = await callReadRpc(
    "list_expired_attempts",
    { p_limit: EXPIRED_ATTEMPT_BATCH },
    expiredAttemptSchema,
  );
  const summary = { submitted: 0, skipped: 0, failed: 0, left: 0 };
  const itemsByAssignment = new Map<string, Promise<AssignableQuestion[]>>();
  for (const attempt of attempts) {
    if (Date.now() >= deadline) {
      summary.left += 1;
      continue;
    }
    try {
      let loading = itemsByAssignment.get(attempt.assignment_id);
      if (!loading) {
        loading = loadAssignmentItems(attempt.assignment_id);
        itemsByAssignment.set(attempt.assignment_id, loading);
      }
      const status = await handInExpiredAttempt(attempt, await loading, now);
      if (status === "submitted") {
        summary.submitted += 1;
      } else {
        summary.skipped += 1;
      }
    } catch (error) {
      summary.failed += 1;
      console.error("Expired attempt failed", attempt.submission_id, describeServiceFailure(error));
    }
  }
  return summary;
}

export interface ResultItem {
  view: QuestionView;
  answerText: string;
  correctText: string;
  isCorrect: boolean;
  pointsEarned: number;
  explain: string;
  // Why a typed answer that differs only in a particle's spelling (わ for は) is wrong.
  hint: string | null;
  // Listening questions only; null for other types.
  transcript: string | null;
  listenCount: number | null;
  points: number;
  // The JLPT section of the question, used by mock exam results; null when it fits none.
  section: JlptSection | null;
  // Its scored section: N3 scores reading apart from grammar.
  scoring: JlptScoreSection | null;
  // Where reused material came from, with the original recording of a listening question.
  source: { url: string; audioUrl: string | null } | null;
  // The grammar points the question tests (its "grammar:" tags), linked once feedback is shown.
  grammarRefs: string[];
}

const answerRowSchema = z.object({
  question_id: z.string(),
  raw: z.unknown(),
  is_correct: z.boolean(),
  points_earned: z.number().int(),
  listen_count: z.number().int(),
});

// Shared by the learner results page (after the feedback gate) and the teacher view.
export async function loadAttemptResultItems(submissionId: string, assignmentId: string) {
  const [items, answers] = await Promise.all([
    loadAssignmentItems(assignmentId),
    selectRows(
      createServiceClient()
        .from("answers")
        .select("question_id, raw, is_correct, points_earned, listen_count")
        .eq("submission_id", submissionId),
      answerRowSchema,
    ),
  ]);
  return toResultItems(items, answers);
}

/**
 * The result items of many attempts in two chunked reads instead of two reads per attempt: the
 * teacher's page for one learner lists every assignment, and a class gains one a day.
 */
export async function loadAttemptsResultItems(
  attempts: readonly { submissionId: string; assignmentId: string }[],
): Promise<Map<string, ResultItem[]>> {
  if (!attempts.length) {
    return new Map();
  }
  const service = createServiceClient();
  const [itemRows, answerRows] = await Promise.all([
    selectEveryPageIn(
      attempts.map((attempt) => attempt.assignmentId),
      (chunk, from, to) =>
        service
          .from("assignment_items")
          .select("assignment_id, question_id, position, question_snapshot")
          .in("assignment_id", chunk)
          .order("assignment_id")
          .order("position")
          .range(from, to),
      z.object({
        assignment_id: z.uuid(),
        question_id: z.string(),
        position: z.number().int(),
        question_snapshot: z.unknown(),
      }),
    ),
    selectEveryPageIn(
      attempts.map((attempt) => attempt.submissionId),
      (chunk, from, to) =>
        service
          .from("answers")
          .select("submission_id, question_id, raw, is_correct, points_earned, listen_count")
          .in("submission_id", chunk)
          .order("submission_id")
          .order("question_id")
          .range(from, to),
      answerRowSchema.extend({ submission_id: z.uuid() }),
    ),
  ]);
  const itemsByAssignment = Map.groupBy(itemRows, (row) => row.assignment_id);
  const answersBySubmission = Map.groupBy(answerRows, (row) => row.submission_id);
  return new Map(
    attempts.map((attempt) => [
      attempt.submissionId,
      toResultItems(
        (itemsByAssignment.get(attempt.assignmentId) ?? [])
          .toSorted((first, second) => first.position - second.position)
          .map((row) => parseSnapshotQuestion(row.question_snapshot)),
        answersBySubmission.get(attempt.submissionId) ?? [],
      ),
    ]),
  );
}

function toResultItems(
  items: readonly AssignableQuestion[],
  answers: readonly z.infer<typeof answerRowSchema>[],
) {
  return items.map((question): ResultItem => {
    const answer = answers.find((item) => item.question_id === question.id);
    const raw = toStoredRawAnswer(answer?.raw);
    return {
      view: toQuestionView(question),
      answerText: describeRawAnswer(question, raw),
      correctText: describeCorrectAnswer(question),
      isCorrect: answer?.is_correct ?? false,
      pointsEarned: answer?.points_earned ?? 0,
      explain: question.explain,
      hint: answer?.is_correct ? null : describeParticleSlip(question, raw ?? undefined),
      transcript: isListeningQuestion(question) ? question.transcript : null,
      listenCount: isListeningQuestion(question) ? (answer?.listen_count ?? 0) : null,
      points: question.points,
      section: jlptSectionOf(question),
      scoring: jlptScoreSectionOf(question),
      source: question.source
        ? { url: question.source.url, audioUrl: question.source.audioUrl ?? null }
        : null,
      grammarRefs: grammarRefs(question.tags),
    };
  });
}

export interface StudentResultsView {
  assignment: Assignment;
  className: string;
  attempt: Attempt | null;
  attemptsUsed: number;
  hasOpenAttempt: boolean;
  isFeedbackAvailable: boolean;
  items: ResultItem[];
  // Practice in a JLPT-format class: the real test's minutes for the same questions.
  studyMinutes: number | null;
  // The submitted attempt before the latest, so the result can say whether the score moved.
  previousAttempt: ScoredAttempt | null;
  // Previously answered incorrectly, then answered correctly on the latest submitted retry.
  correctedQuestionCount: number;
}

export async function getStudentResults(
  userId: string,
  assignmentId: string,
  now: Date,
): Promise<StudentResultsView> {
  const assignment = await loadAssignment(assignmentId);
  const { classRow } = await requireMembership(userId, assignment.classId);
  const attempts = await handInEndedAttempt(
    userId,
    assignment,
    await listUserAttempts(userId, [assignment.id]),
    null,
    now,
  );
  const submitted = attempts
    .filter((attempt) => attempt.status === "submitted")
    .sort((first, second) => second.attemptNo - first.attemptNo);
  const latest = submitted[0] ?? null;
  const canShow = isFeedbackAvailable(assignment, latest?.submittedAt ?? null, now);
  // Before the feedback time only the submission receipt is returned.
  const receipt = latest && {
    ...latest,
    rawDraft: null,
    score: canShow ? latest.score : null,
    maxScore: canShow ? latest.maxScore : null,
    passed: canShow ? latest.passed : null,
  };
  const previous = canShow ? submitted[1] : undefined;
  const [items, priorMistakes] = await Promise.all([
    latest && canShow ? loadAttemptResultItems(latest.id, assignment.id) : [],
    previous && assignment.mode === "practice"
      ? selectRows(
          createServiceClient()
            .from("answers")
            .select("question_id, raw")
            .eq("submission_id", previous.id)
            .eq("is_correct", false),
          answerRowSchema.pick({ question_id: true, raw: true }),
        )
      : [],
  ]);
  const previouslyWrong = new Set(
    priorMistakes
      .filter((answer) => !isBlankAnswer(toStoredRawAnswer(answer.raw) ?? undefined))
      .map((answer) => answer.question_id),
  );
  const studyLevel =
    !assignment.exam && assignment.mode === "practice"
      ? dailyFormatLevel(classRow.daily_practice_format)
      : null;
  const studyMinutes = studyLevel
    ? planStudyPacing(
        studyLevel,
        items.map((item) => item.section),
        new Date(0).toISOString(),
      ).reduce((total, step) => total + step.minutes, 0)
    : 0;
  return {
    assignment,
    className: classRow.name,
    attempt: receipt,
    attemptsUsed: attempts.length,
    hasOpenAttempt: attempts.some((attempt) => attempt.status === "in_progress"),
    isFeedbackAvailable: canShow,
    // Nothing graded leaves the server before the feedback time.
    items,
    studyMinutes: studyMinutes || null,
    previousAttempt: toScoredAttempt(previous),
    correctedQuestionCount: items.filter(
      (item) => item.isCorrect && previouslyWrong.has(item.view.id),
    ).length,
  };
}

function toScoredAttempt(attempt: Attempt | undefined): ScoredAttempt | null {
  if (!attempt || attempt.score === null || !attempt.maxScore) {
    return null;
  }
  return { attemptNo: attempt.attemptNo, score: attempt.score, maxScore: attempt.maxScore };
}
