import assert from "node:assert/strict";
import { test } from "node:test";

import { parseHomeData } from "@/lib/home-data";

const row = {
  key: "assignment:1",
  kind: "assignment",
  title: "Bài 5",
  href: "/assignments/1",
  meta: "Hạn 20:00",
  action: "Làm bài",
  isAction: true,
};

const streak = {
  days: 3,
  hasStudiedToday: false,
  previousMilestone: 3,
  nextMilestone: 7,
  week: [
    { day: "2026-12-21", state: "today" },
    { day: "2026-12-22", state: "future" },
  ],
};

test("start page data keeps the known fields and drops the rest", () => {
  const home = parseHomeData({
    agenda: { rows: [{ ...row, extra: 1 }], moreAssignmentCount: 2, extra: true },
    teaching: {
      rows: [{ ...row, actionHref: "https://meet.google.com/x", isExternal: true }],
      moreCount: 0,
    },
    streak,
    answeredToday: 12,
    hasClass: true,
    kanjiLevel: "n4",
    extra: "x",
  });
  assert.deepEqual(home, {
    agenda: { rows: [row], moreAssignmentCount: 2 },
    teaching: {
      rows: [{ ...row, actionHref: "https://meet.google.com/x", isExternal: true }],
      moreCount: 0,
    },
    streak,
    answeredToday: 12,
    hasClass: true,
    kanjiLevel: "n4",
  });
});

test("signed-out start page data has no agenda, teaching or streak", () => {
  assert.deepEqual(parseHomeData({ agenda: null, teaching: null, streak: null }), {
    agenda: null,
    teaching: null,
    streak: null,
  });
  assert.deepEqual(parseHomeData({ agenda: null }), { agenda: null });
  assert.deepEqual(parseHomeData({ agenda: null, kanjiLevel: null }), {
    agenda: null,
    kanjiLevel: null,
  });
  assert.deepEqual(parseHomeData({ agenda: null, streak: { ...streak, nextMilestone: null } }), {
    agenda: null,
    streak: { ...streak, nextMilestone: null },
  });
});

test("start page data with a wrong field is refused", () => {
  const wrong = [
    null,
    [],
    {},
    { agenda: { rows: [row] } },
    { agenda: { rows: [{ ...row, isAction: "yes" }], moreAssignmentCount: 0 } },
    { agenda: { rows: [{ ...row, title: undefined }], moreAssignmentCount: 0 } },
    { agenda: { rows: [{ ...row, actionHref: 5 }], moreAssignmentCount: 0 } },
    { agenda: { rows: [], moreAssignmentCount: -1 } },
    { agenda: { rows: [], moreAssignmentCount: 1.5 } },
    { agenda: null, teaching: { rows: [], moreCount: "1" } },
    { agenda: null, streak: { ...streak, nextMilestone: 0 } },
    { agenda: null, streak: { ...streak, week: [{ day: "2026-12-21", state: "skipped" }] } },
    { agenda: null, streak: { ...streak, week: null } },
    { agenda: null, answeredToday: -1 },
    { agenda: null, hasClass: "yes" },
    { agenda: null, kanjiLevel: "n1" },
  ];
  for (const value of wrong) {
    assert.throws(() => parseHomeData(value), TypeError, JSON.stringify(value));
  }
});
