import assert from "node:assert/strict";
import { test } from "node:test";

import kanji from "../content/kanji/n3.json";
import syllabus from "../content/n3-syllabus.json";
import { STARTER_LESSONS } from "../lib/starter-lessons";

test("the N3 syllabus spreads every N3 kanji over 16 units, each exactly once", () => {
  assert.equal(syllabus.units.length, 16);
  syllabus.units.forEach((unit, index) => {
    assert.equal(unit.unit, index + 1);
    assert.equal(unit.id, `n3-unit-${String(index + 1).padStart(2, "0")}`);
  });
  const used = syllabus.units.flatMap((unit) => unit.kanji);
  assert.equal(new Set(used).size, used.length, "a kanji is in two units");
  assert.deepEqual(new Set(used), new Set(kanji.items.map((item) => item.kanji)));
});

test("the N3 syllabus grammar ids are unique and each written unit teaches its own points", () => {
  const ids = syllabus.units.flatMap((unit) => unit.grammar.map((point) => point.id));
  assert.equal(new Set(ids).size, ids.length, "a grammar id is in two units");
  for (const unit of syllabus.units) {
    const starter = STARTER_LESSONS.find((item) => item.id === unit.id);
    if (!starter) {
      continue;
    }
    const taught = new Set(starter.draft.content.grammar.map((point) => point.id));
    for (const point of unit.grammar) {
      assert.ok(taught.has(point.id), `${unit.id} does not teach ${point.id}`);
    }
  }
});
