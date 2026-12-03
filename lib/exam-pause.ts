import { firstUnheardClip } from "@/lib/exam-listening";
import { examStandingAt } from "@/lib/exam-sections";

import type { AttemptDraft } from "@/lib/assignment";
import type { ExamPacingStep, JlptSection } from "@/lib/jlpt";

// What the page of a paused exam tells the learner before they go on. The clock stopped at
// pausedAt; resuming moves the attempt's start on by the time paused, so every number here is what
// the timer shows again right after "Làm tiếp".

export interface PausedExamItem {
  id: string;
  type: string;
  audio: string | null;
}

export interface PausedExamInput {
  pacing: readonly ExamPacingStep[];
  startedAt: string;
  pausedAt: string;
  limitMinutes: number;
  draft: Pick<AttemptDraft, "finishedSections" | "listens">;
  /** The exam's questions in order. */
  items: readonly PausedExamItem[];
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
  /** Set when the clock stopped in the listening section: where its run goes on. */
  listening: {
    /** The question number the run starts again from; null once every clip has played. */
    nextPosition: number | null;
    /** At least one clip of the section has played. */
    hasStarted: boolean;
  } | null;
}

export function summarizePausedExam(input: PausedExamInput): PausedExamSummary {
  const standing = examStandingAt({
    pacing: input.pacing,
    startedAt: input.startedAt,
    finishedAt: input.draft.finishedSections,
    limitMinutes: input.limitMinutes,
    at: new Date(input.pausedAt),
  });
  const step =
    standing.sectionIndex === null ? null : (input.pacing[standing.sectionIndex] ?? null);
  let listening: PausedExamSummary["listening"] = null;
  if (step?.section === "listening") {
    // The same clips the listening run plays: the section's listening questions, in order.
    const clips = input.items
      .slice(step.firstPosition - 1, step.lastPosition)
      .map((item, offset) => ({ item, position: step.firstPosition + offset }))
      .filter(({ item }) => item.type === "listen");
    const next = firstUnheardClip(
      clips.map(({ item }) => (item.audio ? item.id : null)),
      input.draft.listens,
    );
    listening = {
      nextPosition: clips[next]?.position ?? null,
      hasStarted: clips.some(({ item }) => (input.draft.listens[item.id] ?? 0) > 0),
    };
  }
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
    questionCount: input.items.length,
    listening,
  };
}
