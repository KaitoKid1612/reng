import assert from "node:assert/strict";
import { test } from "node:test";

import strokesFile from "@/content/kanji/strokes.json";
import { KANJI_LEVELS } from "@/lib/jlpt-kanji";
import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";
import {
  extractKanjiVgStrokes,
  KANJI_STROKE_GRID,
  strokeNumberPositions,
  strokeStart,
} from "@/lib/kanji-strokes";
import { parseKanjiStrokes } from "@/lib/kanji-vg-schema";

const file = parseKanjiStrokes(strokesFile);

test("Every kanji of every level has its KanjiVG strokes, and the file has no others", () => {
  const characters = KANJI_LEVELS.flatMap((level) =>
    KANJI_LEVEL_DATA[level].items.map((item) => item.kanji),
  );
  assert.deepEqual(Object.keys(file.strokes).sort(), [...characters].sort());
  assert.equal(file.source.license, "CC BY-SA 3.0");
});

test("Stroke counts match well-known characters", () => {
  const counts: Record<string, number> = { 一: 1, 二: 2, 三: 3, 土: 3, 日: 4, 学: 8, 書: 10 };
  for (const [character, count] of Object.entries(counts)) {
    assert.equal(file.strokes[character]?.length, count, character);
  }
});

test("A stroke number is placed at the first point of its path", () => {
  assert.deepEqual(strokeStart("M26.63,50.89c1.63,0.4,4.64,0.6"), { x: 26.63, y: 50.89 });
  assert.deepEqual(strokeStart("M 52 17.37 c 1 1"), { x: 52, y: 17.37 });
  assert.throws(() => strokeStart("c1,2"));
});

test("Stroke numbers stay inside the square and never touch each other", () => {
  for (const [character, strokes] of Object.entries(file.strokes)) {
    const positions = strokeNumberPositions(strokes);
    assert.equal(positions.length, strokes.length);
    for (const [index, point] of positions.entries()) {
      assert.ok(point.x > 0 && point.x < KANJI_STROKE_GRID && point.y > 0, character);
      for (const other of positions.slice(0, index)) {
        // Numbers are 8 units high; centres 7 units apart still read as two numbers.
        assert.ok(
          Math.hypot(point.x - other.x, point.y - other.y) >= 7,
          `${character} ${index + 1}`,
        );
      }
      // From 10 on a number is two digits wide, so side by side it needs more room.
      for (const [otherIndex, other] of positions.slice(0, index).entries()) {
        const digits = `${index + 1}${otherIndex + 1}`.length;
        assert.ok(
          Math.abs(point.x - other.x) >= digits * 2.2 || Math.abs(point.y - other.y) >= 6,
          `${character}: ${otherIndex + 1} and ${index + 1}`,
        );
      }
    }
  }
  // 日 starts strokes 1 and 2 at the same corner; the second number moves aside.
  const [first, second] = strokeNumberPositions(file.strokes["日"]);
  assert.ok(Math.hypot(first.x - second.x, first.y - second.y) >= 7);
});

test("KanjiVG strokes are read in stroke order, skipping variants, and a missing kanji fails", () => {
  const xml = `<kanjivg>
<kanji id="kvg:kanji_04e8c"><g>
  <path id="kvg:04e8c-s2" d="M12,80c2,0 4,0 6,0"/>
  <path id="kvg:04e8c-s1" d="M25,32c1,0 3,0 5,0"/>
</g></kanji>
<kanji id="kvg:kanji_04e8c-Kaisho"><g><path id="kvg:04e8c-Kaisho-s1" d="M1,1c0,0"/></g></kanji>
</kanjivg>`;
  assert.deepEqual(extractKanjiVgStrokes(xml, ["二"]), {
    二: ["M25,32c1,0 3,0 5,0", "M12,80c2,0 4,0 6,0"],
  });
  assert.throws(() => extractKanjiVgStrokes(xml, ["二", "三"]), /三/u);
});
