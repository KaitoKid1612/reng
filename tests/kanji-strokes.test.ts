import assert from "node:assert/strict";
import { test } from "node:test";

import strokesFile from "@/content/kanji/strokes.json";
import { KANJI_LEVELS } from "@/lib/jlpt-kanji";
import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";
import { extractKanjiVgStrokes, parseKanjiStrokes, strokeStart } from "@/lib/kanji-strokes";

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
