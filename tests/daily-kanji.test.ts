import assert from "node:assert/strict";
import { test } from "node:test";

import { kanjiLevelOfClasses, pickDailyItem } from "@/lib/daily-kanji";
import { KANJI_LEVELS } from "@/lib/jlpt-kanji";
import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";
import { shiftStudyDay } from "@/lib/study-days";

test("every kanji of a level has its day before one comes back", () => {
  for (const level of KANJI_LEVELS) {
    const { items } = KANJI_LEVEL_DATA[level];
    const seen = new Set<string>();
    for (let offset = 0; offset < items.length; offset += 1) {
      seen.add(pickDailyItem(items, shiftStudyDay("2026-12-24", offset))?.kanji ?? "");
    }
    assert.equal(seen.size, items.length, level);
  }
  assert.equal(pickDailyItem([], "2026-12-24"), null);
});

test("a day has one kanji for everyone", () => {
  const { items } = KANJI_LEVEL_DATA.n4;
  assert.equal(pickDailyItem(items, "2026-12-24"), pickDailyItem(items, "2026-12-24"));
  assert.notEqual(pickDailyItem(items, "2026-12-24"), pickDailyItem(items, "2026-12-25"));
});

test("the kanji level follows the learner's hardest Japanese class", () => {
  const balanced = { subject: "japanese", dailyFormat: "balanced" } as const;
  assert.equal(kanjiLevelOfClasses([{ ...balanced, name: "JLPT N3 – 07/2027" }]), "n3");
  assert.equal(
    kanjiLevelOfClasses([
      { ...balanced, name: "Minna sơ cấp" },
      { ...balanced, name: "Lớp tối", dailyFormat: "jlpt-n4" },
    ]),
    "n4",
  );
  assert.equal(kanjiLevelOfClasses([{ ...balanced, name: "Ôn N2" }]), "n3");
  assert.equal(kanjiLevelOfClasses([{ ...balanced, name: "Tiếng Nhật 2026" }]), "n5");
  assert.equal(
    kanjiLevelOfClasses([{ subject: "chinese", dailyFormat: "balanced", name: "HSK N3" }]),
    null,
  );
  assert.equal(kanjiLevelOfClasses([]), null);
});
