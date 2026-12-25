import "server-only";

import { endOfVietnamDay, toVietnamDate } from "@/lib/daily-practice";
import {
  describeExamSource,
  describeFixedExamSources,
  examTitleFor,
  isRetakeTitle,
  libraryExamSeed,
  nextExamPrintId,
  retakeTitle,
} from "@/lib/exam-library";
import {
  composeJlptExam,
  countJlptSections,
  examClockNow,
  isExamTimeUp,
  JLPT_PRESETS,
  jlptExamMinutes,
} from "@/lib/jlpt";
import {
  examSetKindOf,
  findJlptExamSet,
  fixedRengExamSets,
  wholeTestSets,
} from "@/lib/jlpt-exam-sets";
import { updateAssignment } from "@/lib/server/assignment-management";
import {
  listExamQuestions,
  listClassAssignments,
  listVersionExamQuestions,
  listUserAttempts,
  loadAssignment,
  loadAssignmentItems,
} from "@/lib/server/assignments";
import { getTeacherClass, listClassLessons, listStudentClasses } from "@/lib/server/classes";
import { listLearnerJlptHistory } from "@/lib/server/jlpt-history";
import { listRecentExamUses, publishJlptExam } from "@/lib/server/jlpt-exams";
import { ServiceError } from "@/lib/server/supabase";

import type { ExamSource } from "@/lib/exam-library";
import type { JlptLevel, JlptSection } from "@/lib/jlpt";
import type { JlptExamSet } from "@/lib/jlpt-exam-sets";
import type { PublishJlptExamInput } from "@/lib/server/jlpt-exams";
import type { JlptHistoryEntry } from "@/lib/jlpt-history";
import type { Assignment } from "@/lib/server/assignments";
import type { TeacherClass } from "@/lib/server/classes";

// The "Luyện đề" page: a tab per class, and for the open one every mock exam with where the learner
// stands; for a class the user owns (a self-study class, or a class they teach) the exams it can still open.
export type ExamStatus =
  | { kind: "not-started" }
  | { kind: "in-progress" }
  // Started and stopped by the learner: the clock waits for Làm tiếp.
  | { kind: "paused" }
  // Started, and its time ran out before it was handed in: opening it hands in what was saved.
  | { kind: "time-up" }
  | { kind: "closed" }
  | { kind: "submitted"; result: JlptHistoryEntry | null };

export interface ExamRow {
  assignmentId: string;
  title: string;
  level: JlptLevel;
  minutes: number;
  dueAt: string | null;
  // Null for a class the user only teaches: they do not take its exams.
  status: ExamStatus | null;
}

export interface LibraryEntry {
  source: ExamSource;
  // Exams the class already opened from this lesson.
  opened: number;
  // The source lesson is open to the class: its learners can read its questions and check the
  // answers in the lesson, so an exam from it is not closed-book.
  isSourceOpen: boolean;
}

export interface ClassExams {
  classId: string;
  className: string;
  isSelfStudy: boolean;
  isLearner: boolean;
  isOwner: boolean;
  exams: ExamRow[];
  library: LibraryEntry[];
  // For the owner: the whole tests that ship with Reng and the class has not added yet.
  addable: AddableTest[];
}

export interface ExamClassTab {
  classId: string;
  className: string;
  // Exams this person can still take or finish.
  toDo: number;
}

export interface ExamCenter {
  tabs: ExamClassTab[];
  // The class asked for, or the first with an exam waiting; null when another view is asked for or
  // no class has exams.
  selected: ClassExams | null;
}

// What the address asks for: a class, the class of an exam just opened, or no class at all.
export interface ExamCenterChoice {
  classId?: string;
  assignmentId?: string;
  isPrintView?: boolean;
}

export interface AddableTest {
  setId: string;
  title: string;
  level: JlptLevel;
}

/** The whole tests a class can still add: those no pinned lesson of the class holds. */
function addableTests(library: readonly LibraryEntry[]): AddableTest[] {
  const added = new Set(
    library.flatMap(({ source }) =>
      source.kind === "official" && source.setId ? [source.setId] : [],
    ),
  );
  return wholeTestSets()
    .filter((set) => !added.has(set.id))
    .map((set) => ({ setId: set.id, title: set.title, level: set.level }));
}

/** The pinned lessons of a class that make whole mock exams, with what earlier exams used. */
async function loadLibrary(classId: string, exams: readonly Assignment[], now: Date) {
  const [lessons, uses] = await Promise.all([
    listClassLessons(classId),
    listRecentExamUses(classId),
  ]);
  const used = new Set(uses.map((use) => use.questionId));
  // Banks and official tests have no vocabulary; the Minna lessons a class reads are skipped.
  const candidates = lessons.filter((lesson) => !lesson.hasVocab);
  const openLessons = new Set(
    candidates
      .filter((lesson) => Date.parse(lesson.availableAt) <= now.getTime())
      .map((lesson) => lesson.lessonId),
  );
  const sources = await Promise.all(
    candidates.map(async (lesson) => {
      const questions = await listVersionExamQuestions(lesson.versionId);
      const bank = describeExamSource(
        lesson.lessonId,
        lesson.title,
        questions.map((question) => ({
          id: question.id,
          type: question.type,
          tags: question.tags,
          passage: question.passage ?? null,
        })),
        used,
      );
      if (bank?.kind !== "bank") {
        return bank ? [bank] : [];
      }
      // A bank that holds a fixed exam offers it first: one exam the teacher can also print.
      const fixed = describeFixedExamSources(
        lesson.lessonId,
        lesson.title,
        new Set(questions.map((question) => question.id)),
        fixedRengExamSets(),
      );
      return [...fixed, bank];
    }),
  );
  // A fixed exam counts by its title; the bank's own numbering (Đề Reng N5 số k) skips it.
  const fixedTitles = new Set(fixedRengExamSets().map((set) => set.title));
  return sources.flat().map((source): LibraryEntry => ({
    source,
    isSourceOpen: openLessons.has(source.lessonId),
    opened: exams.filter(
      (exam) =>
        exam.lessonId === source.lessonId &&
        (source.kind === "fixed"
          ? exam.title === source.title
          : // A retake reuses an exam's questions, so a bank's numbering skips it.
            !fixedTitles.has(exam.title) && !isRetakeTitle(exam.title)),
    ).length,
  }));
}

function statusOf(
  assignment: Assignment,
  attempts: Awaited<ReturnType<typeof listUserAttempts>>,
  results: ReadonlyMap<string, JlptHistoryEntry>,
  now: Date,
): ExamStatus {
  const mine = attempts.filter((attempt) => attempt.assignmentId === assignment.id);
  if (mine.some((attempt) => attempt.status === "submitted")) {
    return { kind: "submitted", result: results.get(assignment.id) ?? null };
  }
  // A teacher's Đóng bài closes an exam like its closing time does: no Làm đề, no Làm tiếp.
  const isClosed =
    assignment.status === "closed" ||
    (assignment.dueAt !== null && Date.parse(assignment.dueAt) < now.getTime());
  if (isClosed) {
    return { kind: "closed" };
  }
  const open = mine.find((attempt) => attempt.status === "in_progress");
  if (
    open &&
    assignment.exam &&
    isExamTimeUp(open.startedAt, assignment.exam.timeLimitMinutes, examClockNow(open.pausedAt, now))
  ) {
    return { kind: "time-up" };
  }
  if (open?.pausedAt) {
    return { kind: "paused" };
  }
  return mine.length ? { kind: "in-progress" } : { kind: "not-started" };
}

// ownedClasses: the caller's listTeacherClasses, empty for a learner; the page needs it too.
export async function loadExamCenter(
  userId: string,
  ownedClasses: readonly TeacherClass[],
  choice: ExamCenterChoice,
  now: Date,
): Promise<ExamCenter> {
  const learnerClasses = await listStudentClasses(userId);
  const japaneseOwned = ownedClasses.filter((item) => item.active && item.language_tag === "ja-JP");
  const classIds = [
    ...new Set([...learnerClasses.map((item) => item.id), ...japaneseOwned.map((item) => item.id)]),
  ];
  const assignments = (await listClassAssignments(classIds)).filter((item) => item.exam !== null);
  const [attempts, history] = await Promise.all([
    listUserAttempts(
      userId,
      assignments.map((item) => item.id),
    ),
    listLearnerJlptHistory(userId, now),
  ]);
  const results = new Map(history.map((entry) => [entry.assignmentId, entry]));
  const owned = new Map(japaneseOwned.map((item) => [item.id, item]));
  const learnerIds = new Set(learnerClasses.map((item) => item.id));
  const summaries = [
    ...learnerClasses.map((item) => ({
      id: item.id,
      name: item.name,
      isSelfStudy: item.isSelfStudy,
    })),
    ...japaneseOwned
      .filter((item) => !learnerIds.has(item.id))
      .map((item) => ({ id: item.id, name: item.name, isSelfStudy: item.self_study })),
  ];
  const classes = summaries
    .map((item) => {
      const isLearner = learnerIds.has(item.id);
      return {
        classId: item.id,
        className: item.name,
        isSelfStudy: item.isSelfStudy,
        isLearner,
        isOwner: owned.has(item.id),
        exams: assignments
          .filter((exam) => exam.classId === item.id && exam.exam)
          .map((exam) => ({
            assignmentId: exam.id,
            title: exam.title,
            level: exam.exam?.level ?? "N5",
            minutes: exam.exam?.timeLimitMinutes ?? 0,
            dueAt: exam.dueAt,
            status: isLearner ? statusOf(exam, attempts, results, now) : null,
          })),
      };
    })
    // An owned class always has something: exams in its library, or the ones it can add.
    .filter((item) => item.exams.length || item.isOwner);
  const tabs = classes.map((item) => ({
    classId: item.classId,
    className: item.className,
    toDo: item.exams.filter(isExamToDo).length,
  }));
  if (choice.isPrintView || !classes.length) {
    return { tabs, selected: null };
  }
  const chosen =
    classes.find((item) => item.classId === choice.classId) ??
    classes.find((item) => item.exams.some((exam) => exam.assignmentId === choice.assignmentId)) ??
    classes.find((item) => item.exams.some(isExamToDo)) ??
    classes[0];
  // Reading a library opens every question bank of the class, so only the shown class pays for it.
  const library = chosen.isOwner
    ? await loadLibrary(
        chosen.classId,
        assignments.filter((exam) => exam.classId === chosen.classId),
        now,
      )
    : [];
  return {
    tabs,
    selected: { ...chosen, library, addable: chosen.isOwner ? addableTests(library) : [] },
  };
}

/** An exam the learner can still take or finish. */
export function isExamToDo(exam: Pick<ExamRow, "status">) {
  return Boolean(
    exam.status && ["not-started", "in-progress", "paused", "time-up"].includes(exam.status.kind),
  );
}

// publish_jlpt_mock_exam asks for a closing time; the results of an "after_due" exam wait for it.
const CLOSING_DAYS = 30;

function closingTimeFrom(now: Date) {
  return endOfVietnamDay(toVietnamDate(new Date(now.getTime() + CLOSING_DAYS * 86_400_000)));
}

/**
 * Publishes an exam learners may take whenever they like. Only an exam whose results come out at
 * its closing time keeps one; any other has it taken off right after it is published.
 */
async function publishOpenEndedExam(
  teacherId: string,
  input: Omit<PublishJlptExamInput, "dueAt">,
  now: Date,
  questionIds: string[] | undefined,
  seed?: string,
) {
  const exam = await publishJlptExam(
    teacherId,
    { ...input, dueAt: closingTimeFrom(now) },
    questionIds,
    seed,
  );
  if (input.feedbackPolicy === "after_submit") {
    await updateAssignment(teacherId, exam.assignmentId, {
      title: input.title,
      dueAt: null,
      allowLate: false,
    });
  }
  return exam;
}

/**
 * Opens one exam from the class's library: an official test as it is, or the next Reng exam from
 * a bank, with the level's time and results right after handing in.
 */
export async function openExamFromLibrary(
  teacherId: string,
  classId: string,
  lessonId: string,
  now: Date,
  // Set for a fixed Reng exam (reng-n5-1…); otherwise the lesson's official test or next exam.
  examSetId: string | null = null,
) {
  await getTeacherClass(teacherId, classId);
  const exams = (await listClassAssignments([classId])).filter((item) => item.exam !== null);
  const library = await loadLibrary(classId, exams, now);
  const entry = library.find(
    (item) =>
      item.source.lessonId === lessonId &&
      (examSetId
        ? item.source.kind === "fixed" && item.source.setId === examSetId
        : item.source.kind !== "fixed"),
  );
  if (!entry) {
    throw new ServiceError("no_exam_questions");
  }
  if (entry.source.kind !== "bank" && entry.opened > 0) {
    throw new ServiceError("already_open");
  }
  const fixedSet = entry.source.kind === "fixed" ? findJlptExamSet(entry.source.setId) : null;
  // A whole test takes the official time of the sections it has (no listening, no 35 minutes).
  const timeLimitMinutes =
    entry.source.kind === "official"
      ? jlptExamMinutes(
          entry.source.level,
          countJlptSections(await listExamQuestions(classId, lessonId)),
        )
      : JLPT_PRESETS[entry.source.level].minutes;
  return publishOpenEndedExam(
    teacherId,
    {
      classId,
      lessonId,
      level: entry.source.level,
      title: examTitleFor(entry.source, entry.opened),
      timeLimitMinutes,
      feedbackPolicy: "after_submit",
    },
    now,
    fixedSet?.questions.map((question) => question.id),
    libraryExamSeed(classId, lessonId, entry.opened),
  );
}

/**
 * "Mở lại": the class owner opens an exam the class already had once more, with the same
 * questions in the same order, its time and results policy. The earlier exam and its results stay
 * as they are.
 */
// A limit that was the level's default when the exam opened takes today's official minutes for the
// test's own sections (an older workbook test: 125 at N4, not 115); a teacher's own limit stays.
function reopenedMinutes(
  level: JlptLevel,
  timeLimitMinutes: number,
  sections: Record<JlptSection, number>,
) {
  return timeLimitMinutes === JLPT_PRESETS[level].minutes
    ? jlptExamMinutes(level, sections)
    : timeLimitMinutes;
}

export async function reopenExam(teacherId: string, assignmentId: string, now: Date) {
  const assignment = await loadAssignment(assignmentId);
  if (!assignment.exam) {
    throw new ServiceError("not_found");
  }
  await getTeacherClass(teacherId, assignment.classId);
  const [items, classExams] = await Promise.all([
    loadAssignmentItems(assignmentId),
    listClassAssignments([assignment.classId]),
  ]);
  const { assignmentId: reopenedId } = await publishOpenEndedExam(
    teacherId,
    {
      classId: assignment.classId,
      lessonId: assignment.lessonId,
      level: assignment.exam.level,
      title: retakeTitle(
        assignment.title,
        classExams.filter((exam) => exam.exam !== null).map((exam) => exam.title),
      ),
      timeLimitMinutes: reopenedMinutes(
        assignment.exam.level,
        assignment.exam.timeLimitMinutes,
        countJlptSections(items),
      ),
      feedbackPolicy: assignment.feedbackPolicy,
    },
    now,
    items.map((item) => item.id),
  );
  return { assignmentId: reopenedId, classId: assignment.classId };
}

/**
 * The exam "Mở đề này" would open next from a pinned lesson (not a fixed Reng exam, which prints
 * from its set), for the class owner's print link: a bank's next composed exam, or a whole test.
 */
export async function loadNextLibraryExam(
  classId: string,
  lessonId: string,
  now: Date,
): Promise<JlptExamSet | null> {
  const exams = (await listClassAssignments([classId])).filter((item) => item.exam !== null);
  const library = await loadLibrary(classId, exams, now);
  const entry = library.find(
    (item) => item.source.lessonId === lessonId && item.source.kind !== "fixed",
  );
  if (!entry) {
    return null;
  }
  const [questions, recentUses] = await Promise.all([
    listExamQuestions(classId, lessonId),
    listRecentExamUses(classId),
  ]);
  const composition = composeJlptExam(
    questions.map((question) => ({
      id: question.id,
      type: question.type,
      tags: question.tags,
      passage: question.passage ?? null,
    })),
    recentUses,
    entry.source.level,
    libraryExamSeed(classId, lessonId, entry.opened),
  );
  const byId = new Map(questions.map((question) => [question.id, question]));
  const picked = composition.questionIds.flatMap((id) => byId.get(id) ?? []);
  if (!picked.length) {
    return null;
  }
  return {
    id: nextExamPrintId(classId, lessonId),
    kind: examSetKindOf(picked),
    level: entry.source.level,
    title: examTitleFor(entry.source, entry.opened),
    year: null,
    bankLessonId: null,
    questions: picked,
  };
}
