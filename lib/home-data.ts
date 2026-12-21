import type { TodayRow } from "@/lib/learner-today";
import type { StudyCard, StudyWeekDay } from "@/lib/study-streak";

// What /api/me/agenda sends the signed-in start page. Checked by hand rather than with Zod: the
// start page is the first page most people open, and Zod would add ~33 KB (brotli) to its
// JavaScript. Like a Zod object, the reader keeps only the known fields and throws on a wrong one.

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
}

type Fields = Record<string, unknown>;

const WEEK_STATES: readonly StudyWeekDay["state"][] = ["studied", "missed", "today", "future"];

function invalid(): never {
  throw new TypeError("Unexpected start page data");
}

function isFields(value: unknown): value is Fields {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function fields(value: unknown): Fields {
  return isFields(value) ? value : invalid();
}

function text(value: unknown): string {
  return typeof value === "string" ? value : invalid();
}

function flag(value: unknown): boolean {
  return typeof value === "boolean" ? value : invalid();
}

function count(value: unknown): number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : invalid();
}

function list<T>(value: unknown, read: (item: unknown) => T): T[] {
  return Array.isArray(value) ? value.map(read) : invalid();
}

function nullable<T>(value: unknown, read: (item: unknown) => T): T | null {
  return value === null ? null : read(value);
}

function readRow(value: unknown): TodayRow {
  const row = fields(value);
  return {
    key: text(row.key),
    kind: text(row.kind),
    title: text(row.title),
    href: text(row.href),
    meta: text(row.meta),
    action: text(row.action),
    isAction: flag(row.isAction),
    ...(row.actionHref === undefined ? {} : { actionHref: text(row.actionHref) }),
    ...(row.isExternal === undefined ? {} : { isExternal: flag(row.isExternal) }),
  };
}

function readWeekDay(value: unknown): StudyWeekDay {
  const day = fields(value);
  const state = WEEK_STATES.find((candidate) => candidate === day.state) ?? invalid();
  return { day: text(day.day), state };
}

function readStreak(value: unknown): StudyCard {
  const streak = fields(value);
  const nextMilestone = nullable(streak.nextMilestone, count);
  return {
    days: count(streak.days),
    hasStudiedToday: flag(streak.hasStudiedToday),
    previousMilestone: count(streak.previousMilestone),
    nextMilestone: nextMilestone === 0 ? invalid() : nextMilestone,
    week: list(streak.week, readWeekDay),
  };
}

function readAgenda(value: unknown): HomeAgendaData {
  const agenda = fields(value);
  return {
    rows: list(agenda.rows, readRow),
    moreAssignmentCount: count(agenda.moreAssignmentCount),
  };
}

function readTeaching(value: unknown): HomeTeachingData {
  const teaching = fields(value);
  return { rows: list(teaching.rows, readRow), moreCount: count(teaching.moreCount) };
}

export function parseHomeData(value: unknown): HomeData {
  const home = fields(value);
  return {
    agenda: nullable(home.agenda, readAgenda),
    ...(home.teaching === undefined ? {} : { teaching: nullable(home.teaching, readTeaching) }),
    ...(home.streak === undefined ? {} : { streak: nullable(home.streak, readStreak) }),
  };
}
