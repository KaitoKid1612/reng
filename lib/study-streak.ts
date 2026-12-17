import { countStudyStreak, shiftStudyDay, studyWeekStart, toStudyDay } from "@/lib/study-days";

// Streak goals shown to learners: each milestone is the next thing to aim for after the last.
export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100, 180, 365] as const;

export interface StreakStatus {
  days: number;
  hasStudiedToday: boolean;
  // The last milestone reached, 0 before the first one.
  previousMilestone: number;
  // The next milestone to reach, null after the last one.
  nextMilestone: number | null;
}

export function describeStreak(days: number, hasStudiedToday: boolean): StreakStatus {
  const nextMilestone = STREAK_MILESTONES.find((milestone) => milestone > days) ?? null;
  const reached = STREAK_MILESTONES.filter((milestone) => milestone <= days);
  return { days, hasStudiedToday, previousMilestone: reached.at(-1) ?? 0, nextMilestone };
}

export interface StudyWeekDay {
  // "YYYY-MM-DD" in Vietnam time.
  day: string;
  state: "studied" | "missed" | "today" | "future";
}

/** The learner's stamp card: the streak and the days of this week, Monday first. */
export interface StudyCard extends StreakStatus {
  week: StudyWeekDay[];
}

// "today" is today without study yet; once there is some, the day is "studied" like the others.
function studyDayState(day: string, today: string, hasStudied: boolean): StudyWeekDay["state"] {
  if (hasStudied) {
    return "studied";
  }
  if (day === today) {
    return "today";
  }
  return day < today ? "missed" : "future";
}

export function describeStudyCard(activity: readonly (Date | string)[], now: Date): StudyCard {
  const studied = new Set(activity.map(toStudyDay));
  const today = toStudyDay(now);
  const monday = studyWeekStart(now);
  return {
    ...describeStreak(countStudyStreak(activity, now), studied.has(today)),
    week: Array.from({ length: 7 }, (_, index) => {
      const day = shiftStudyDay(monday, index);
      return { day, state: studyDayState(day, today, studied.has(day)) };
    }),
  };
}

/** The card after the first study of the day, before the server has counted it. */
export function stampToday(card: StudyCard): StudyCard {
  if (card.hasStudiedToday) {
    return card;
  }
  return {
    ...describeStreak(card.days + 1, true),
    week: card.week.map((item) => (item.state === "today" ? { ...item, state: "studied" } : item)),
  };
}
