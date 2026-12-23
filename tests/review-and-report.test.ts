import assert from "node:assert/strict";
import { test } from "node:test";

import {
  buildMemberReport,
  buildReportCsv,
  computeLearnerLabel,
  escapeCsvCell,
  isAssignedToMember,
  selectLatestSubmissions,
  summarizeClass,
  summarizeListening,
} from "../lib/class-report";
import { createJoinCode, formatJoinCode, isJoinCode, normalizeJoinCode } from "../lib/join-code";
import {
  createSchedulerState,
  parseSchedulerState,
  scheduleReview,
  SCHEDULER_VERSION,
  updateMistakeProgress,
} from "../lib/srs";
import {
  countStudyStreak,
  formatNearbyDateTime,
  formatStudyDateTime,
  formatStudyDay,
  isStreakSettled,
  toStudyDay,
} from "../lib/study-days";

test("FSRS state round-trips with a locked scheduler version", () => {
  const now = new Date("2026-10-28T01:00:00Z");
  const initial = createSchedulerState(now);
  const reviewed = scheduleReview(initial, 3, now);
  assert.equal(reviewed.reps, 1);
  assert.ok(Date.parse(reviewed.due) > now.getTime());
  assert.deepEqual(
    parseSchedulerState(SCHEDULER_VERSION, JSON.parse(JSON.stringify(reviewed))),
    reviewed,
  );
  assert.throws(() => parseSchedulerState("fsrs-unknown", reviewed));
  assert.throws(() => parseSchedulerState(SCHEDULER_VERSION, { ...reviewed, reps: -1 }));
  const forgotten = scheduleReview(reviewed, 1, new Date(reviewed.due));
  assert.ok(
    Date.parse(forgotten.due) <=
      Date.parse(scheduleReview(reviewed, 4, new Date(reviewed.due)).due),
  );
});

test("mistakes resolve after three consecutive correct reviews and reopen on failure", () => {
  let progress = updateMistakeProgress(0, true);
  progress = updateMistakeProgress(progress.correctStreak, true);
  assert.deepEqual(progress, { correctStreak: 2, isResolved: false });
  assert.deepEqual(updateMistakeProgress(progress.correctStreak, false), {
    correctStreak: 0,
    isResolved: false,
  });
  assert.deepEqual(updateMistakeProgress(progress.correctStreak, true), {
    correctStreak: 3,
    isResolved: true,
  });
});

test("study streaks use Vietnam calendar days", () => {
  assert.equal(toStudyDay("2026-10-27T17:30:00Z"), "2026-10-28");
  const now = new Date("2026-10-28T03:00:00Z");
  assert.equal(countStudyStreak(["2026-10-27T02:00:00Z", "2026-10-26T02:00:00Z"], now), 2);
  assert.equal(countStudyStreak(["2026-10-28T00:10:00Z", "2026-10-27T02:00:00Z"], now), 2);
  assert.equal(countStudyStreak(["2026-10-25T02:00:00Z"], now), 0);
});

test("dates read the same everywhere: time then full Vietnam date", () => {
  assert.equal(formatStudyDay("2026-11-04"), "04/11/2026");
  assert.equal(formatStudyDateTime("2026-11-04T16:59:00Z"), "23:59 04/11/2026");
  // After 17:00 UTC it is already the next day in Vietnam.
  assert.equal(formatStudyDateTime(new Date("2026-11-04T17:05:00Z")), "00:05 05/11/2026");
});

test("a streak is settled only once its first missing day lies inside the loaded activity", () => {
  // Noon on 3 November in Vietnam; studied 3, 2 and 1 November, nothing on 31 October.
  const now = new Date("2026-11-03T05:00:00Z");
  const studied = ["2026-11-03T02:00:00Z", "2026-11-02T02:00:00Z", "2026-11-01T02:00:00Z"];
  // Loaded back to 30 October: 31 October is known to be empty, so the streak is 3.
  const loaded = [...studied, "2026-10-30T02:00:00Z"];
  assert.equal(isStreakSettled(loaded, "2026-10-30T02:00:00Z", now), true);
  assert.equal(countStudyStreak(loaded, now), 3);
  // Loaded only back to 1 November: 31 October may still hold reviews, so read further.
  assert.equal(isStreakSettled(studied, "2026-11-01T02:00:00Z", now), false);
});

test("join codes avoid ambiguous characters and normalize learner input", () => {
  let seed = 0;
  const code = createJoinCode((size) => seed++ % size);
  assert.equal(isJoinCode(code), true);
  assert.equal(/[01ILO]/.test(code), false);
  assert.equal(normalizeJoinCode(" abcd-efgh "), "ABCDEFGH");
  assert.equal(formatJoinCode("ABCDEFGH"), "ABCD-EFGH");
  assert.equal(isJoinCode("ABCD1FGH"), false);
});

const assignments = [
  { id: "a1", title: "Bài 1", dueAt: "2026-10-10T00:00:00Z", publishedAt: "2026-10-01T00:00:00Z" },
  { id: "a2", title: "Bài 2", dueAt: "2026-10-20T00:00:00Z", publishedAt: "2026-10-11T00:00:00Z" },
  { id: "a3", title: "=Bài 3", dueAt: null, publishedAt: "2026-10-21T00:00:00Z" },
];
const member = {
  userId: "u1",
  fullName: "Trần Thị Ngọc Ánh",
  email: "anh@example.test",
  joinedAt: "2026-09-30T00:00:00Z",
};
const now = new Date("2026-10-28T00:00:00Z");

test("reports use the latest attempt and average percentages instead of raw scores", () => {
  const latest = selectLatestSubmissions([
    {
      assignmentId: "a1",
      userId: "u1",
      attemptNo: 1,
      score: 10,
      maxScore: 10,
      submittedAt: "2026-10-02T00:00:00Z",
    },
    {
      assignmentId: "a1",
      userId: "u1",
      attemptNo: 2,
      score: 5,
      maxScore: 10,
      submittedAt: "2026-10-03T00:00:00Z",
    },
    {
      assignmentId: "a2",
      userId: "u1",
      attemptNo: 1,
      score: 3,
      maxScore: 3,
      submittedAt: "2026-10-12T00:00:00Z",
    },
  ]);
  const report = buildMemberReport({ member, assignments, latest, passScore: 70, now });
  assert.deepEqual(report.percents, { a1: 50, a2: 100, a3: null });
  assert.equal(report.averagePercent, 75);
  assert.equal(report.submittedCount, 2);
  assert.equal(report.assignedCount, 3);
  assert.equal(report.label, "passing");
});

test("work published before a join counts once the learner has an attempt in progress", () => {
  const rejoined = { ...member, joinedAt: "2026-10-15T00:00:00Z" };
  const empty = new Map();
  const without = buildMemberReport({
    member: rejoined,
    assignments,
    latest: empty,
    passScore: 70,
    now,
  });
  const started = buildMemberReport({
    member: rejoined,
    assignments,
    latest: empty,
    passScore: 70,
    now,
    started: new Set(["a1"]),
  });
  assert.equal(without.assignedCount, 1);
  assert.equal(started.assignedCount, 2);
  assert.equal(started.submittedCount, 0);
  assert.equal(started.percents.a1, null);
});

test("labels follow abandoned, failing, weak listening, passing and no-data precedence", () => {
  const empty = new Map();
  assert.equal(
    buildMemberReport({ member, assignments, latest: empty, passScore: 70, now }).label,
    "abandoned",
  );
  const rejoined = { ...member, joinedAt: "2026-10-15T00:00:00Z" };
  assert.equal(
    buildMemberReport({ member: rejoined, assignments, latest: empty, passScore: 70, now }).label,
    "no_data",
    "work published before the current join does not count",
  );
  const earlierWork = selectLatestSubmissions([
    {
      assignmentId: "a1",
      userId: "u1",
      attemptNo: 1,
      score: 4,
      maxScore: 5,
      submittedAt: "2026-10-16T00:00:00Z",
    },
  ]);
  const lateJoiner = buildMemberReport({
    member: rejoined,
    assignments,
    latest: earlierWork,
    passScore: 70,
    now,
  });
  assert.deepEqual(
    [lateJoiner.assignedCount, lateJoiner.submittedCount, lateJoiner.averagePercent],
    [2, 1, 80],
    "earlier work counts once the learner submits it",
  );
  const listening = { percent: null, averageListens: null };
  assert.equal(
    computeLearnerLabel({ isAbandoned: false, averagePercent: 69.9, passScore: 70, listening }),
    "failing",
  );
  assert.equal(
    computeLearnerLabel({
      isAbandoned: false,
      averagePercent: 90,
      passScore: 70,
      listening: { percent: 55, averageListens: 1 },
    }),
    "weak_listening",
  );
  assert.equal(
    computeLearnerLabel({
      isAbandoned: false,
      averagePercent: 90,
      passScore: 70,
      listening: { percent: 80, averageListens: 3.5 },
    }),
    "weak_listening",
  );
});

test("listening summaries come from listening answers only and stay empty without them", () => {
  assert.deepEqual(summarizeListening(undefined), { percent: null, averageListens: null });
  assert.deepEqual(
    summarizeListening({ pointsEarned: 0, maxPoints: 0, listenTotal: 0, answerCount: 0 }),
    { percent: null, averageListens: null },
  );
  const summary = summarizeListening({
    pointsEarned: 1,
    maxPoints: 3,
    listenTotal: 7,
    answerCount: 2,
  });
  assert.equal(Math.round(summary.percent ?? 0), 33);
  assert.equal(summary.averageListens, 3.5);
  assert.equal(
    computeLearnerLabel({
      isAbandoned: false,
      averagePercent: 90,
      passScore: 70,
      listening: summary,
    }),
    "weak_listening",
  );
});

test("CSV keeps Vietnamese text, leaves missing scores blank and neutralizes formulas", () => {
  const latest = selectLatestSubmissions([
    {
      assignmentId: "a1",
      userId: "u1",
      attemptNo: 1,
      score: 2,
      maxScore: 3,
      submittedAt: "2026-10-02T00:00:00Z",
    },
  ]);
  const reports = [
    buildMemberReport({
      member: { ...member, fullName: '=HYPERLINK("x") "Ánh"' },
      assignments,
      latest,
      passScore: 70,
      now,
      lastStudyDay: "2026-10-02",
    }),
  ];
  const csv = buildReportCsv(assignments, reports);
  assert.ok(csv.startsWith("﻿"));
  assert.ok(csv.includes('"\'=HYPERLINK(""x"") ""Ánh"""'));
  assert.ok(csv.includes('"\'=Bài 3 (%)"'));
  assert.ok(csv.includes('"66.7","",""'), "missing scores are blank, not zero");
  assert.ok(csv.includes('"02/10/2026"'));
  assert.equal(escapeCsvCell("-1+2"), '"\'-1+2"');
  assert.equal(escapeCsvCell("@SUM"), '"\'@SUM"');
  assert.deepEqual(summarizeClass(reports), {
    submittedCount: 1,
    averagePercent: (2 / 3) * 100,
    passingCount: 0,
    attentionCount: 1,
  });
});

test("work counts from the Vietnam day a learner joins, or once they took it up", () => {
  // Joined at 12:00 Vietnam time on 26/11; the daily set went out at 06:00 the same day.
  const joinedAt = "2026-11-26T05:00:00Z";
  assert.equal(isAssignedToMember("2026-11-25T23:00:00Z", joinedAt, false), true);
  // A set from the evening before the join day (23:00 on 25/11 in Vietnam) does not count…
  assert.equal(isAssignedToMember("2026-11-25T16:00:00Z", joinedAt, false), false);
  // …unless the learner started or handed it in.
  assert.equal(isAssignedToMember("2026-11-25T16:00:00Z", joinedAt, true), true);
  assert.equal(isAssignedToMember("2026-12-01T00:00:00Z", joinedAt, false), true);
});

test("a nearby moment names today, tomorrow and yesterday by Vietnam day, and another year", () => {
  // 00:30 on 31/12 in Vietnam, still 30/12 in UTC.
  const now = new Date("2026-12-30T17:30:00Z");
  assert.equal(formatNearbyDateTime("2026-12-31T16:59:00Z", now), "hôm nay, 23:59");
  assert.equal(formatNearbyDateTime("2026-12-31T17:05:00Z", now), "ngày mai, 00:05");
  assert.equal(formatNearbyDateTime("2026-12-30T16:59:00Z", now), "hôm qua, 23:59");
  assert.equal(formatNearbyDateTime("2026-12-25T02:27:00Z", now), "25/12, 09:27");
  assert.equal(formatNearbyDateTime("2027-01-05T02:27:00Z", now), "05/01/2027, 09:27");
});
