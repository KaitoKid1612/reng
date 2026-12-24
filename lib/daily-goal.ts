import { toStudyDay } from "@/lib/study-days";

// The learner's goal for a day, in questions: those of the sets handed in, the cards reviewed and
// what they practise on their own. The goal itself is a choice kept in the browser, so it needs no
// account setting and never becomes a mark a teacher sees.
export const DAILY_GOALS = [10, 20, 40, 60] as const;
export type DailyGoal = (typeof DAILY_GOALS)[number];
export const DEFAULT_DAILY_GOAL: DailyGoal = 20;

/** Reads a stored goal; anything that is not one of the choices is the default. */
export function parseDailyGoal(value: string | null): DailyGoal {
  return DAILY_GOALS.find((goal) => String(goal) === value) ?? DEFAULT_DAILY_GOAL;
}

export interface GoalProgress {
  // How far the ring is filled, 0–100.
  percent: number;
  isReached: boolean;
  message: string;
}

export function describeGoal(done: number, goal: number): GoalProgress {
  const isReached = done >= goal;
  if (isReached) {
    const extra = done - goal;
    return {
      percent: 100,
      isReached,
      message: extra > 0 ? `Đạt rồi, còn làm thêm ${extra} câu nữa!` : "Đạt rồi, giỏi quá!",
    };
  }
  return {
    // A day just short of its goal must not look finished.
    percent: Math.min(99, Math.round((done / goal) * 100)),
    isReached,
    message:
      done === 0
        ? "Bài đã nộp, thẻ đã ôn, câu tự luyện đều được tính."
        : `Còn ${goal - done} câu nữa là đạt.`,
  };
}

function isAnswered(value: unknown) {
  if (typeof value === "string") {
    return value.trim() !== "";
  }
  return Array.isArray(value) && value.length > 0;
}

/** Questions answered in a stored attempt; what was left blank is not work done. */
export function countAnsweredQuestions(draft: unknown) {
  if (typeof draft !== "object" || draft === null || !("answers" in draft)) {
    return 0;
  }
  const { answers } = draft;
  return typeof answers === "object" && answers !== null
    ? Object.values(answers).filter(isAnswered).length
    : 0;
}

/**
 * Questions answered today on the server's record. The study activity holds one instant per set
 * handed in and one per card reviewed, so what is not a set is a review of one question.
 */
export function countAnsweredToday(
  activity: readonly (Date | string)[],
  answersPerSet: readonly number[],
  now: Date,
) {
  const today = toStudyDay(now);
  const instants = activity.filter((instant) => toStudyDay(instant) === today).length;
  const reviews = Math.max(0, instants - answersPerSet.length);
  return reviews + answersPerSet.reduce((total, count) => total + count, 0);
}

/** Answers given in the browser's own practice on one day (components/progress/practice-tally.ts). */
export interface PracticeTally {
  // "YYYY-MM-DD" in Vietnam time.
  day: string;
  count: number;
}

/** Reads the stored tally; another day's, or anything unreadable, starts again from zero. */
export function parsePracticeTally(stored: string | null, today: string): PracticeTally {
  const match = /^(\d{4}-\d{2}-\d{2}):(\d{1,6})$/u.exec(stored ?? "");
  return match && match[1] === today
    ? { day: today, count: Number(match[2]) }
    : { day: today, count: 0 };
}

export function formatPracticeTally({ day, count }: PracticeTally) {
  return `${day}:${count}`;
}
