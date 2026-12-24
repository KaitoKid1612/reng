import { KANJI_LEVELS } from "@/lib/kanji-levels";
import {
  invalidField,
  readCount,
  readFields,
  readFlag,
  readList,
  readNullable,
  readOneOf,
  readText,
} from "@/lib/json-fields";

import type { KanjiLevel } from "@/lib/kanji-levels";
import type { TodayRow } from "@/lib/learner-today";
import type { StudyCard, StudyWeekDay } from "@/lib/study-streak";

// What /api/me/agenda sends the signed-in start page, read without Zod (lib/json-fields.ts): it is
// the first page most people open.

export interface HomeAgendaData {
  rows: TodayRow[];
  moreAssignmentCount: number;
}

export interface HomeTeachingData {
  rows: TodayRow[];
  moreCount: number;
}

export interface HomeData {
  agenda: HomeAgendaData | null;
  // Teachers only: "Hôm nay dạy gì", as on /teach.
  teaching?: HomeTeachingData | null;
  streak?: StudyCard | null;
  // Questions of the sets handed in today and cards reviewed today, for the daily goal.
  answeredToday?: number;
  // Studies in at least one active class.
  hasClass?: boolean;
  // The kanji level that suits the learner's Japanese classes; null without one.
  kanjiLevel?: KanjiLevel | null;
}

const WEEK_STATES: readonly StudyWeekDay["state"][] = ["studied", "missed", "today", "future"];

function readRow(value: unknown): TodayRow {
  const row = readFields(value);
  return {
    key: readText(row.key),
    kind: readText(row.kind),
    title: readText(row.title),
    href: readText(row.href),
    meta: readText(row.meta),
    action: readText(row.action),
    isAction: readFlag(row.isAction),
    ...(row.actionHref === undefined ? {} : { actionHref: readText(row.actionHref) }),
    ...(row.isExternal === undefined ? {} : { isExternal: readFlag(row.isExternal) }),
  };
}

function readWeekDay(value: unknown): StudyWeekDay {
  const day = readFields(value);
  return { day: readText(day.day), state: readOneOf(day.state, WEEK_STATES) };
}

function readStreak(value: unknown): StudyCard {
  const streak = readFields(value);
  const nextMilestone = readNullable(streak.nextMilestone, readCount);
  return {
    days: readCount(streak.days),
    hasStudiedToday: readFlag(streak.hasStudiedToday),
    previousMilestone: readCount(streak.previousMilestone),
    nextMilestone: nextMilestone === 0 ? invalidField() : nextMilestone,
    week: readList(streak.week, readWeekDay),
  };
}

function readAgenda(value: unknown): HomeAgendaData {
  const agenda = readFields(value);
  return {
    rows: readList(agenda.rows, readRow),
    moreAssignmentCount: readCount(agenda.moreAssignmentCount),
  };
}

function readTeaching(value: unknown): HomeTeachingData {
  const teaching = readFields(value);
  return { rows: readList(teaching.rows, readRow), moreCount: readCount(teaching.moreCount) };
}

function readKanjiLevel(value: unknown): KanjiLevel {
  return readOneOf(value, KANJI_LEVELS);
}

export function parseHomeData(value: unknown): HomeData {
  const home = readFields(value);
  return {
    agenda: readNullable(home.agenda, readAgenda),
    ...(home.teaching === undefined ? {} : { teaching: readNullable(home.teaching, readTeaching) }),
    ...(home.streak === undefined ? {} : { streak: readNullable(home.streak, readStreak) }),
    ...(home.answeredToday === undefined ? {} : { answeredToday: readCount(home.answeredToday) }),
    ...(home.hasClass === undefined ? {} : { hasClass: readFlag(home.hasClass) }),
    ...(home.kanjiLevel === undefined
      ? {}
      : { kanjiLevel: readNullable(home.kanjiLevel, readKanjiLevel) }),
  };
}
