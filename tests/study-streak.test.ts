import { test } from "node:test";
import assert from "node:assert/strict";

import { describeStreak, describeStudyCard, stampToday } from "../lib/study-streak";

test("A streak aims at the next milestone and remembers the last one reached", () => {
  assert.deepEqual(describeStreak(0, false), {
    days: 0,
    hasStudiedToday: false,
    previousMilestone: 0,
    nextMilestone: 3,
  });
  assert.equal(describeStreak(3, true).previousMilestone, 3);
  assert.equal(describeStreak(3, true).nextMilestone, 7);
  assert.equal(describeStreak(29, true).nextMilestone, 30);
  assert.equal(describeStreak(400, true).nextMilestone, null);
});

test("the stamp card shows this week's days, Monday first, in Vietnam time", () => {
  // Thursday 17/12/2026, 08:00 in Vietnam. 18:00 UTC on Monday is already Tuesday there.
  const now = new Date("2026-12-17T01:00:00Z");
  const card = describeStudyCard(["2026-12-16T03:00:00Z", "2026-12-14T18:00:00Z"], now);
  assert.equal(card.days, 2);
  assert.deepEqual(
    card.week.map((item) => item.state),
    ["missed", "studied", "studied", "today", "future", "future", "future"],
  );
  assert.equal(card.week[0].day, "2026-12-14");
});

test("the first study of the day stamps today once", () => {
  const now = new Date("2026-12-17T01:00:00Z");
  const before = describeStudyCard(["2026-12-16T03:00:00Z"], now);
  const after = stampToday(before);
  assert.deepEqual([after.days, after.hasStudiedToday, after.week[3].state], [2, true, "studied"]);
  assert.equal(stampToday(after), after);
});
