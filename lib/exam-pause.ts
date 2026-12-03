import { examStandingAt } from "@/lib/exam-sections";

import type { ExamPacingStep, JlptSection } from "@/lib/jlpt";

// Pausing a timed exam. The clock stopped at pausedAt; resuming moves the attempt's start on by
// the time paused, so every number the paused page shows is what the timer shows again right
// after "Làm tiếp".

interface ExamClockInput {
  pacing: readonly ExamPacingStep[];
  startedAt: string;
  /** When each closed section was handed in early (the draft's `finishedSections`). */
  finishedAt?: readonly string[];
  limitMinutes: number;
}

/**
 * The listening section of an exam taken section by section is the one place an exam cannot be
 * paused: its recording runs straight through like the exam room's, and a pause would let a clip be
 * heard again. Neither the page (no button) nor the server (the pause route) allows it. An exam on
 * a single clock, or one whose time is over, is not locked here.
 */
export function isPauseLockedAt(input: ExamClockInput & { at: Date }) {
  const standing = examStandingAt(input);
  return (
    standing.sectionIndex !== null &&
    standing.totalLeftMs > 0 &&
    input.pacing[standing.sectionIndex]?.section === "listening"
  );
}

export interface PausedExamInput extends ExamClockInput {
  pausedAt: string;
  questionCount: number;
  answeredCount: number;
}

export interface PausedExamSummary {
  section: {
    index: number;
    count: number;
    section: JlptSection;
    leftMs: number;
  } | null;
  totalLeftMs: number;
  answeredCount: number;
  questionCount: number;
}

export function summarizePausedExam(input: PausedExamInput): PausedExamSummary {
  const standing = examStandingAt({ ...input, at: new Date(input.pausedAt) });
  const step =
    standing.sectionIndex === null ? null : (input.pacing[standing.sectionIndex] ?? null);
  return {
    section:
      step && standing.sectionIndex !== null
        ? {
            index: standing.sectionIndex,
            count: input.pacing.length,
            section: step.section,
            leftMs: standing.sectionLeftMs ?? 0,
          }
        : null,
    totalLeftMs: standing.totalLeftMs,
    answeredCount: input.answeredCount,
    questionCount: input.questionCount,
  };
}
