import assert from "node:assert/strict";
import { test } from "node:test";

import { listAchievements } from "@/lib/achievements";

test("a medal names what is earned and what the next one asks for", () => {
  const [sets] = listAchievements({ sets: 12 });
  assert.deepEqual(sets, {
    id: "sets",
    name: "Chăm làm bài",
    unit: "bài đã nộp",
    count: 12,
    tier: 2,
    tierName: "Bạc",
    nextStep: 40,
    nextTierName: "Vàng",
    percent: 30,
  });
});

test("a medal starts empty and stops at the last tier", () => {
  const [none] = listAchievements({ perfect: 0 });
  assert.equal(none.tier, 0);
  assert.equal(none.tierName, null);
  assert.equal(none.nextTierName, "Đồng");
  assert.equal(none.percent, 0);

  const [all] = listAchievements({ perfect: 75 });
  assert.equal(all.tierName, "Kim cương");
  assert.equal(all.nextStep, null);
  assert.equal(all.nextTierName, null);
  assert.equal(all.percent, 100);
});

test("reaching a step earns its medal, one short does not", () => {
  assert.equal(listAchievements({ mistakes: 4 })[0].tier, 0);
  assert.equal(listAchievements({ mistakes: 5 })[0].tier, 1);
  // 39 of 40 must not look finished.
  assert.equal(listAchievements({ sets: 39 })[0].percent, 97);
});

test("counts left out have no medal", () => {
  const ids = listAchievements({ lessons: 3, cards: 0 }).map((item) => item.id);
  assert.deepEqual(ids, ["cards", "lessons"]);
});
