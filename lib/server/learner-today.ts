import "server-only";

import { practiceRetriesLeft } from "@/lib/assignment";
import { buildTodayPlan } from "@/lib/learner-today";

import type { getLearnerAgenda } from "@/lib/server/learner";

type LearnerAgenda = Awaited<ReturnType<typeof getLearnerAgenda>>;

// The learner's day from an agenda already read, with the class timetables it needs. Lớp của tôi
// and the home page both use it, so they never disagree about what is due.
export function planLearnerToday(agenda: LearnerAgenda, now: Date) {
  return buildTodayPlan(
    {
      classes: agenda.classes.map((item) => ({
        ...item,
        slots: agenda.schedules.get(item.id)?.slots ?? [],
      })),
      openAssignments: agenda.openAssignments.map((item) => ({
        id: item.assignment.id,
        classId: item.assignment.classId,
        title: item.assignment.title,
        dueAt: item.assignment.dueAt,
        inProgress: item.status === "in_progress",
        isDaily: agenda.dailyAssignmentIds.has(item.assignment.id),
        retriesLeft: practiceRetriesLeft(item, now),
      })),
      lessons: agenda.openLessons,
      readLessonIds: agenda.readLessonIds,
      dueCardCount: agenda.dueCardCount,
      dueMistakeCount: agenda.dueMistakeCount,
      hasMoreDueCards: agenda.hasMoreDueCards,
    },
    now,
  );
}
