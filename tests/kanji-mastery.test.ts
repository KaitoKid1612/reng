import assert from "node:assert/strict";
import { test } from "node:test";

import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";
import { isMastered, masteryStageOf, summarizeMastery } from "@/lib/kanji-mastery";
import { createSchedulerState, scheduleReview } from "@/lib/srs";

test("A character's stage follows how many days it can wait before it is forgotten", () => {
  assert.equal(masteryStageOf(null), "unseen");
  assert.equal(masteryStageOf({ stability: 0 }), "new");
  assert.equal(masteryStageOf({ stability: 6.9 }), "new");
  assert.equal(masteryStageOf({ stability: 7 }), "learning");
  assert.equal(masteryStageOf({ stability: 29.9 }), "learning");
  assert.equal(masteryStageOf({ stability: 30 }), "known");
  assert.equal(masteryStageOf({ stability: 120 }), "lasting");
  assert.equal(isMastered("known"), true);
  assert.equal(isMastered("lasting"), true);
  assert.equal(isMastered("learning"), false);
});

test("A character climbs with good reviews and falls back after a lapse", () => {
  let now = new Date("2026-12-01T00:00:00Z");
  let state = scheduleReview(createSchedulerState(now), 3, now);
  assert.equal(masteryStageOf(state), "new");
  const climbed: string[] = [];
  for (let review = 0; review < 4; review++) {
    now = new Date(state.due);
    state = scheduleReview(state, 3, now);
    climbed.push(masteryStageOf(state));
  }
  // Reviewed right each time it was due: it reaches "known" within a few reviews.
  assert.ok(climbed.includes("known") || climbed.includes("lasting"), climbed.join(" "));
  now = new Date(state.due);
  const lapsed = scheduleReview(state, 1, now);
  assert.ok(lapsed.stability < state.stability);
  assert.notEqual(masteryStageOf(lapsed), masteryStageOf(state));
});

test("A level's summary counts each stage, unlearned characters included", () => {
  const items = KANJI_LEVEL_DATA.n5.items;
  const summary = summarizeMastery(items, {
    [items[0].kanji]: "new",
    [items[1].kanji]: "known",
    [items[2].kanji]: "lasting",
    // A card of a character no longer in the list is not counted.
    龍: "lasting",
  });
  assert.equal(summary.total, items.length);
  assert.equal(summary.mastered, 2);
  assert.deepEqual(summary.counts, {
    unseen: items.length - 3,
    new: 1,
    learning: 0,
    known: 1,
    lasting: 1,
  });
});
