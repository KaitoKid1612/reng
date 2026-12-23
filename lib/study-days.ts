// Vietnam has no daylight saving time, so a fixed offset gives the learner's calendar day.
const VIETNAM_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

const STUDY_TIME_ZONE = "Asia/Ho_Chi_Minh";

export function toStudyDay(instant: Date | string) {
  const time = typeof instant === "string" ? Date.parse(instant) : instant.getTime();
  if (Number.isNaN(time)) {
    throw new Error("Invalid study timestamp.");
  }
  return new Date(time + VIETNAM_OFFSET_MS).toISOString().slice(0, 10);
}

function previousDay(day: string) {
  return new Date(Date.parse(`${day}T00:00:00Z`) - DAY_MS).toISOString().slice(0, 10);
}

// Counts consecutive study days ending today, or yesterday when today has no activity yet.
// The first day without study before the streak, walking back from today (or yesterday when
// nobody studied yet today).
function findStreakGap(days: ReadonlySet<string>, now: Date) {
  let cursor = toStudyDay(now);
  if (!days.has(cursor)) {
    cursor = previousDay(cursor);
  }
  while (days.has(cursor)) {
    cursor = previousDay(cursor);
  }
  return cursor;
}

// Activity is read newest first, so every day after the oldest loaded instant is complete. The
// streak is known once its gap day falls after that instant; until then older activity could
// still extend it.
export function isStreakSettled(
  activity: readonly (Date | string)[],
  oldestLoaded: Date | string,
  now: Date,
) {
  return findStreakGap(new Set(activity.map(toStudyDay)), now) > toStudyDay(oldestLoaded);
}

export function countStudyStreak(activity: readonly (Date | string)[], now: Date) {
  const days = new Set(activity.map(toStudyDay));
  let cursor = toStudyDay(now);
  if (!days.has(cursor)) {
    cursor = previousDay(cursor);
  }
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = previousDay(cursor);
  }
  return streak;
}

/** Monday of the Vietnam-time week containing the instant, as "YYYY-MM-DD". */
export function studyWeekStart(instant: Date | string) {
  const day = Date.parse(`${toStudyDay(instant)}T00:00:00Z`);
  const daysSinceMonday = (new Date(day).getUTCDay() + 6) % 7;
  return new Date(day - daysSinceMonday * DAY_MS).toISOString().slice(0, 10);
}

/** Moves a "YYYY-MM-DD" calendar day by whole days. */
export function shiftStudyDay(day: string, days: number) {
  return new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}

/** The instant a Vietnam calendar day starts. */
export function studyDayStart(day: string) {
  return Date.parse(`${day}T00:00:00Z`) - VIETNAM_OFFSET_MS;
}

export function latestStudyDay(activity: readonly (Date | string)[]) {
  return activity.map(toStudyDay).sort().at(-1) ?? null;
}

/**
 * "23:59 04/11/2026" in Vietnam time. Built from the day and time helpers so every page writes a
 * date the same way ("vi-VN" short style would give "23:59 4/11/26" beside "04/11/2026").
 */
export function formatStudyDateTime(instant: string | Date) {
  return `${formatStudyTime(instant)} ${formatStudyDay(toStudyDay(instant))}`;
}

/**
 * A moment read against today, for rows a person scans: "hôm nay, 23:59", "ngày mai, 08:00",
 * "25/12, 09:27", and the year only when it is another one.
 */
export function formatNearbyDateTime(instant: string | Date, now: Date) {
  const day = toStudyDay(instant);
  const today = toStudyDay(now);
  const names = new Map([
    [today, "hôm nay"],
    [shiftStudyDay(today, 1), "ngày mai"],
    [shiftStudyDay(today, -1), "hôm qua"],
  ]);
  const date = formatStudyDay(day);
  const label = names.get(day) ?? (day.slice(0, 4) === today.slice(0, 4) ? date.slice(0, 5) : date);
  return `${label}, ${formatStudyTime(instant)}`;
}

const timeFormatter = new Intl.DateTimeFormat("vi-VN", {
  timeZone: STUDY_TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** "23:59" in Vietnam time. */
export function formatStudyTime(instant: string | Date) {
  return timeFormatter.format(typeof instant === "string" ? new Date(instant) : instant);
}

export function formatStudyDay(day: string) {
  const [year, month, date] = day.split("-");
  return `${date}/${month}/${year}`;
}
