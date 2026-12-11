import "server-only";

import { z } from "zod";

import { isFeedbackAvailable } from "@/lib/assignment";
import { estimateJlptScore, jlptScoreSectionOf, jlptSectionOf } from "@/lib/jlpt";
import { summarizeClassExam } from "@/lib/jlpt-class";
import { summarizeJlptHistory } from "@/lib/jlpt-history";
import {
  listClassAssignments,
  listUserAttempts,
  loadAssignmentItems,
  loadAttemptResultItems,
  loadAttemptsResultItems,
} from "@/lib/server/assignments";
import { listStudentClasses } from "@/lib/server/classes";
import { createServiceClient, selectEveryPageIn } from "@/lib/server/supabase";

import type { JlptLevel, JlptScoredItem } from "@/lib/jlpt";
import type { ClassExamSummary } from "@/lib/jlpt-class";
import type { JlptExamResult } from "@/lib/jlpt-history";
import type { Assignment } from "@/lib/server/assignments";

interface VisibleExam {
  assignmentId: string;
  title: string;
  level: JlptLevel;
  submittedAt: string;
  submissionId: string;
}

// The learner's mock exams whose results may be seen, each with its latest submitted attempt.
async function listVisibleExams(userId: string, now: Date): Promise<VisibleExam[]> {
  // A finished (archived) class keeps its results in the learner's history.
  const classes = await listStudentClasses(userId, { includeArchived: true });
  const exams = (await listClassAssignments(classes.map((item) => item.id))).filter(
    (assignment) => assignment.exam !== null,
  );
  if (!exams.length) {
    return [];
  }
  const attempts = await listUserAttempts(
    userId,
    exams.map((assignment) => assignment.id),
  );
  return exams.flatMap((assignment): VisibleExam[] => {
    const latest = attempts
      .filter((attempt) => attempt.assignmentId === assignment.id)
      .filter((attempt) => attempt.status === "submitted")
      .sort((first, second) => second.attemptNo - first.attemptNo)[0];
    if (
      !assignment.exam ||
      !latest?.submittedAt ||
      !isFeedbackAvailable(assignment, latest.submittedAt, now)
    ) {
      return [];
    }
    return [
      {
        assignmentId: assignment.id,
        title: assignment.title,
        level: assignment.exam.level,
        submittedAt: latest.submittedAt,
        submissionId: latest.id,
      },
    ];
  });
}

async function withItems(exam: VisibleExam): Promise<JlptExamResult> {
  return {
    assignmentId: exam.assignmentId,
    title: exam.title,
    level: exam.level,
    submittedAt: exam.submittedAt,
    items: await loadAttemptResultItems(exam.submissionId, exam.assignmentId),
  };
}

/**
 * The learner's own mock exams across their classes, once each exam's results may be seen: the
 * same latest attempt and items as the result page, so both show the same numbers.
 */
export async function listLearnerJlptHistory(userId: string, now: Date) {
  const exams = await listVisibleExams(userId, now);
  const items = await loadAttemptsResultItems(exams);
  return summarizeJlptHistory(
    exams.map((exam) => ({
      assignmentId: exam.assignmentId,
      title: exam.title,
      level: exam.level,
      submittedAt: exam.submittedAt,
      items: items.get(exam.submissionId) ?? [],
    })),
  );
}

/**
 * The /180 change of one exam against the learner's previous estimated exam of the same level,
 * as listLearnerJlptHistory computes it, reading only the items of the exams it compares.
 */
export async function findJlptChange(userId: string, assignmentId: string, now: Date) {
  const exams = await listVisibleExams(userId, now);
  const target = exams.find((exam) => exam.assignmentId === assignmentId);
  if (!target) {
    return null;
  }
  const current = await withItems(target);
  const estimate = estimateJlptScore(current.level, current.items);
  if (!estimate) {
    return null;
  }
  const earlier = exams
    .filter(
      (exam) =>
        exam.level === target.level &&
        Date.parse(exam.submittedAt) < Date.parse(target.submittedAt),
    )
    .sort((first, second) => Date.parse(second.submittedAt) - Date.parse(first.submittedAt));
  for (const exam of earlier) {
    const previous = await withItems(exam);
    const previousEstimate = estimateJlptScore(previous.level, previous.items);
    if (previousEstimate) {
      return estimate.total - previousEstimate.total;
    }
  }
  return null;
}

/** The newest mock exams the class page scores; older ones stay on each learner's page. */
export const CLASS_JLPT_EXAMS = 6;

const examSubmissionSchema = z.object({
  id: z.uuid(),
  assignment_id: z.uuid(),
  user_id: z.uuid(),
  attempt_no: z.number().int(),
});

const examAnswerSchema = z.object({
  submission_id: z.uuid(),
  question_id: z.string(),
  points_earned: z.number().int(),
  is_correct: z.boolean(),
});

/**
 * The class's newest mock exams scored for the teacher: each current learner's latest submitted
 * attempt, scaled like the learner's result page. A teacher sees results before the learner's
 * feedback opens, as on the student page. An unanswered question counts as wrong.
 */
export async function listClassJlptExams(
  assignments: readonly Pick<Assignment, "id" | "title" | "publishedAt" | "exam">[],
  learnerIds: readonly string[],
): Promise<ClassExamSummary[]> {
  const exams = assignments
    .flatMap((assignment) =>
      assignment.exam ? [{ ...assignment, level: assignment.exam.level }] : [],
    )
    .sort((first, second) => second.publishedAt.localeCompare(first.publishedAt))
    .slice(0, CLASS_JLPT_EXAMS);
  if (!exams.length) {
    return [];
  }
  const service = createServiceClient();
  const learners = new Set(learnerIds);
  const submissions = (
    await selectEveryPageIn(
      exams.map((exam) => exam.id),
      (chunk, from, to) =>
        service
          .from("submissions")
          .select("id, assignment_id, user_id, attempt_no")
          .in("assignment_id", chunk)
          .eq("status", "submitted")
          .order("id")
          .range(from, to),
      examSubmissionSchema,
    )
  ).filter((row) => learners.has(row.user_id));
  const latest = new Map<string, z.infer<typeof examSubmissionSchema>>();
  for (const row of submissions) {
    const key = `${row.assignment_id}:${row.user_id}`;
    const kept = latest.get(key);
    if (!kept || kept.attempt_no < row.attempt_no) {
      latest.set(key, row);
    }
  }
  const kept = [...latest.values()];
  const [answers, itemsByExam] = await Promise.all([
    selectEveryPageIn(
      kept.map((row) => row.id),
      (chunk, from, to) =>
        service
          .from("answers")
          .select("submission_id, question_id, points_earned, is_correct")
          .in("submission_id", chunk)
          .order("submission_id")
          .order("question_id")
          .range(from, to),
      examAnswerSchema,
    ),
    Promise.all(exams.map((exam) => loadAssignmentItems(exam.id))),
  ]);
  const answerOf = new Map(
    answers.map((answer) => [`${answer.submission_id}:${answer.question_id}`, answer]),
  );
  return exams.map((exam, index) => {
    const questions = itemsByExam[index];
    return summarizeClassExam({
      assignmentId: exam.id,
      title: exam.title,
      level: exam.level,
      attempts: kept
        .filter((row) => row.assignment_id === exam.id)
        .map((row) => ({
          userId: row.user_id,
          items: questions.map((question): JlptScoredItem => {
            const answer = answerOf.get(`${row.id}:${question.id}`);
            return {
              section: jlptSectionOf(question),
              scoring: jlptScoreSectionOf(question),
              isCorrect: answer?.is_correct ?? false,
              pointsEarned: answer?.points_earned ?? 0,
              points: question.points,
            };
          }),
        })),
    });
  });
}
