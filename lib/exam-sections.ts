import type { AttemptDraft } from "@/lib/assignment";
import type { ExamPacingStep } from "@/lib/jlpt";

// A timed mock exam is taken section by section, like the real test: each section has its own
// minutes (N4 25/55/35, N5 20/40/30, scaled to the attempt's limit), closes when they run out,
// and cannot be opened again. A learner who hands a section in early starts the next one at once
// with its full minutes; the spare time of the finished section is dropped.

export interface ExamSectionWindow extends ExamPacingStep {
  startsAt: string;
}

const MINUTE_MS = 60_000;

// A finish time comes from the learner's device clock, corrected by the server's clock at page
// load; it may still run this far ahead of the server.
export const SECTION_CLOCK_SKEW_MS = 30_000;

/**
 * When each section opens and closes: one after another from the start of the attempt, each
 * closing at the end of its minutes or when the learner handed it in, whichever came first.
 */
export function scheduleExamSections(
  pacing: readonly ExamPacingStep[],
  startedAt: string,
  finishedAt: readonly string[] = [],
): ExamSectionWindow[] {
  let start = Date.parse(startedAt);
  return pacing.map((step, index) => {
    const scheduledEnd = start + step.minutes * MINUTE_MS;
    const finished = finishedAt[index] ? Date.parse(finishedAt[index]) : Number.NaN;
    const end = Number.isFinite(finished)
      ? Math.max(start, Math.min(scheduledEnd, finished))
      : scheduledEnd;
    const window = {
      ...step,
      startsAt: new Date(start).toISOString(),
      endsAt: new Date(end).toISOString(),
    };
    start = end;
    return window;
  });
}

/** The section open at this time, or the number of sections once the last one has closed. */
export function openSectionIndex(windows: readonly ExamSectionWindow[], now: number) {
  const index = windows.findIndex((window) => Date.parse(window.endsAt) > now);
  return index < 0 ? windows.length : index;
}

/**
 * The finish times after the learner hands in this section early: sections that closed on time
 * before it get their end, so each time stays at its section's index.
 */
export function finishSection(
  windows: readonly ExamSectionWindow[],
  finishedAt: readonly string[] = [],
  index: number,
  at: string,
) {
  const finished = finishedAt.slice(0, index);
  while (finished.length < index) {
    finished.push(windows[finished.length].endsAt);
  }
  finished.push(at);
  return finished;
}

export interface ExamStanding {
  /** The section the clock is in, or null for an exam taken on a single clock. */
  sectionIndex: number | null;
  /** What is left of that section, never more than what is left of the exam; null without one. */
  sectionLeftMs: number | null;
  /** What is left of the whole exam, as its timer counts it. */
  totalLeftMs: number;
}

interface ExamStandingInput {
  pacing: readonly ExamPacingStep[];
  startedAt: string;
  finishedAt?: readonly string[];
  limitMinutes: number;
  /** The time the clock shows: the moment of a pause, for the page of a paused exam. */
  at: Date;
}

/**
 * Where an exam's clock stands at a time: the open section and the time left in it and in the
 * whole exam. The paused page reads it at the moment of the pause, so it tells the learner what
 * waits for them (the timer then goes on from exactly this).
 */
export function examStandingAt({
  pacing,
  startedAt,
  finishedAt = [],
  limitMinutes,
  at,
}: ExamStandingInput): ExamStanding {
  const now = at.getTime();
  const limitEnd = Date.parse(startedAt) + limitMinutes * MINUTE_MS;
  if (pacing.length < 2) {
    return { sectionIndex: null, sectionLeftMs: null, totalLeftMs: Math.max(0, limitEnd - now) };
  }
  const windows = scheduleExamSections(pacing, startedAt, finishedAt);
  const sectionIndex = Math.min(openSectionIndex(windows, now), windows.length - 1);
  const examEnd = Math.min(limitEnd, Date.parse(windows[windows.length - 1].endsAt));
  const totalLeftMs = Math.max(0, examEnd - now);
  return {
    sectionIndex,
    sectionLeftMs: Math.min(
      totalLeftMs,
      Math.max(0, Date.parse(windows[sectionIndex].endsAt) - now),
    ),
    totalLeftMs,
  };
}

interface SectionLockInput {
  pacing: readonly ExamPacingStep[];
  startedAt: string;
  /** The exam's question ids in position order. */
  questionIds: readonly string[];
  /** The draft the server holds. */
  stored: AttemptDraft;
  /** The draft the page sent. */
  incoming: AttemptDraft;
  now: Date;
  /** How long after a section's end the server still accepts its answers. */
  graceMs: number;
}

function keepStored<T>(target: Record<string, T>, stored: Record<string, T>, id: string) {
  if (id in stored) {
    target[id] = stored[id];
  } else {
    delete target[id];
  }
}

/**
 * The draft the server keeps for an exam taken section by section. A section the learner already
 * handed in, or whose time ran out (plus the grace), keeps its saved answers; so does a section
 * that has not opened yet. Finish times are only appended, and one from the future counts as now.
 */
export function lockExamSections({
  pacing,
  startedAt,
  questionIds,
  stored,
  incoming,
  now,
  graceMs,
}: SectionLockInput): AttemptDraft {
  if (pacing.length < 2) {
    return incoming;
  }
  const nowMs = now.getTime();
  const storedFinished = stored.finishedSections ?? [];
  const incomingFinished = incoming.finishedSections ?? [];
  const finished = [...storedFinished];
  for (
    let index = finished.length;
    index < Math.min(incomingFinished.length, pacing.length);
    index += 1
  ) {
    const at = Date.parse(incomingFinished[index]);
    finished.push(at > nowMs + SECTION_CLOCK_SKEW_MS ? now.toISOString() : incomingFinished[index]);
  }
  const before = scheduleExamSections(pacing, startedAt, storedFinished);
  const after = scheduleExamSections(pacing, startedAt, finished);
  const answers = { ...incoming.answers };
  const listens = { ...incoming.listens };
  pacing.forEach((step, index) => {
    const isClosed =
      index < storedFinished.length || nowMs > Date.parse(before[index].endsAt) + graceMs;
    const isUnopened = Date.parse(after[index].startsAt) > nowMs + SECTION_CLOCK_SKEW_MS;
    if (!isClosed && !isUnopened) {
      return;
    }
    for (let position = step.firstPosition; position <= step.lastPosition; position += 1) {
      const id = questionIds[position - 1];
      if (id) {
        keepStored(answers, stored.answers, id);
        keepStored(listens, stored.listens, id);
      }
    }
  });
  return {
    answers,
    checked: incoming.checked,
    listens,
    ...(finished.length ? { finishedSections: finished } : {}),
  };
}
