import { countAnsweredToday } from "@/lib/daily-goal";
import { kanjiLevelOfClasses } from "@/lib/daily-kanji";
import { focusTodayItems, toTodayRows } from "@/lib/learner-today";
import { authorizeRead, errorResponse, jsonResponse } from "@/lib/server/api";
import { getLearnerAgenda, getStudyActivity, listAnswerCountsToday } from "@/lib/server/learner";
import { planLearnerToday } from "@/lib/server/learner-today";
import { getTeacherToday } from "@/lib/server/teacher-today";
import { describeStudyCard } from "@/lib/study-streak";

export async function GET() {
  const auth = await authorizeRead();
  if (auth.response) {
    return jsonResponse({ agenda: null, teaching: null, streak: null });
  }
  try {
    const now = new Date();
    const { account } = auth;
    // A teacher's start page leads with today's teaching; their own study follows.
    const [agenda, teaching, activity, answerCounts] = await Promise.all([
      getLearnerAgenda(account.id, now),
      account.role === "teacher" ? getTeacherToday(account.id, now) : null,
      getStudyActivity(account.id, now),
      listAnswerCountsToday(account.id, now),
    ]);
    const card = describeStudyCard(activity, now);
    const plan = planLearnerToday(agenda, now);
    const hasClass = agenda.classes.length > 0;
    return jsonResponse({
      agenda: {
        rows: toTodayRows(focusTodayItems(plan.items, now), now, agenda.classes.length > 1),
        moreAssignmentCount: plan.moreAssignmentCount,
      },
      teaching,
      // A teacher who studies in no class and has no streak gets no stamp card; a learner has one
      // from the first day.
      streak: hasClass || card.days > 0 || account.role === "student" ? card : null,
      answeredToday: countAnsweredToday(activity, answerCounts, now),
      hasClass,
      kanjiLevel: kanjiLevelOfClasses(agenda.classes),
    });
  } catch (error) {
    return errorResponse(error);
  }
}
