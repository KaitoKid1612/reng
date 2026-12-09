import assert from "node:assert/strict";
import { test } from "node:test";

import partsFile from "@/content/kanji/parts.json";
import strokesFile from "@/content/kanji/strokes.json";
import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";
import { starsFor } from "@/lib/kanji-learning";
import {
  BUILD_TILES,
  createBuildRounds,
  extractKanjiVgParts,
  isBuiltRight,
  isShowablePart,
  parseKanjiParts,
} from "@/lib/kanji-parts";
import { parseKanjiStrokes } from "@/lib/kanji-strokes";

const parts = parseKanjiParts(partsFile);
const strokes = parseKanjiStrokes(strokesFile);

// A repeatable "random", so the rounds are the same on every run.
function sequence(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

test("Each kanji's parts use each of its strokes exactly once, from the same KanjiVG release", () => {
  assert.deepEqual(parts.source, strokes.source);
  for (const [character, list] of Object.entries(parts.parts)) {
    const used = list.flatMap((part) => part.strokes).sort((first, second) => first - second);
    const all = strokes.strokes[character]?.map((_, index) => index);
    assert.deepEqual(used, all, character);
    assert.ok(
      list.every((part) => isShowablePart(part.part)),
      character,
    );
  }
  assert.deepEqual(
    parts.parts["明"]?.map((part) => part.part),
    ["日", "月"],
  );
  assert.ok(Object.keys(parts.parts).length >= 400);
});

test("KanjiVG parts: a split component counts once; loose strokes or odd names leave a kanji out", () => {
  const xml = `<kanjivg>
<kanji id="kvg:kanji_056fd"><g kvg:element="国">
  <g kvg:element="囗" kvg:part="1"><path id="kvg:056fd-s1" d=""/><path id="kvg:056fd-s2" d=""/></g>
  <g kvg:element="玉"><path id="kvg:056fd-s3" d=""/><path id="kvg:056fd-s4" d=""/></g>
  <g kvg:element="囗" kvg:part="2"><path id="kvg:056fd-s5" d=""/></g>
</g></kanji>
<kanji id="kvg:kanji_04e09"><g kvg:element="三">
  <g kvg:element="一"><path id="kvg:04e09-s1" d=""/></g>
  <path id="kvg:04e09-s2" d=""/><path id="kvg:04e09-s3" d=""/>
</g></kanji>
<kanji id="kvg:kanji_04e89"><g kvg:element="争">
  <g kvg:element="𠂊"><path id="kvg:04e89-s1" d=""/></g>
  <g kvg:element="⺕"><path id="kvg:04e89-s2" d=""/></g>
</g></kanji>
</kanjivg>`;
  assert.deepEqual(extractKanjiVgParts(xml, ["国", "三", "争"]), {
    国: [
      { part: "囗", strokes: [0, 1, 4] },
      { part: "玉", strokes: [2, 3] },
    ],
  });
  assert.equal(isShowablePart("亻"), true);
  assert.equal(isShowablePart("マ"), true);
  assert.equal(isShowablePart("𠂊"), false);
  assert.equal(isShowablePart("CDP-8BC4"), false);
});

test("A round shows six tiles: the kanji's parts, one per use, and parts it does not use", () => {
  const items = KANJI_LEVEL_DATA.n4.items;
  const pool = items.flatMap((item) => (parts.parts[item.kanji] ?? []).map((part) => part.part));
  const rounds = createBuildRounds(items, parts.parts, pool, () => null, sequence(5), 400);
  assert.equal(rounds.length, items.filter((item) => parts.parts[item.kanji]).length);
  for (const round of rounds) {
    const answer = round.parts.map((part) => part.part);
    assert.equal(round.tiles.length, BUILD_TILES, round.kanji);
    const decoys = round.tiles.map((tile) => tile.part).filter((part) => !answer.includes(part));
    assert.equal(decoys.length, BUILD_TILES - answer.length, round.kanji);
    assert.equal(new Set(decoys).size, decoys.length, round.kanji);
    assert.ok(
      isBuiltRight(
        round.tiles.map((tile) => tile.part).filter((part) => answer.includes(part)),
        round.parts,
      ),
    );
  }
  assert.equal(createBuildRounds(items, parts.parts, pool, () => null, sequence(5)).length, 10);
});

test("A build is right only with every part, as often as the kanji uses it", () => {
  const forest = [
    { part: "木", strokes: [0, 1, 2, 3] },
    { part: "木", strokes: [4, 5, 6, 7] },
  ];
  assert.equal(isBuiltRight(["木", "木"], forest), true);
  assert.equal(isBuiltRight(["木"], forest), false);
  assert.equal(isBuiltRight(["木", "木", "日"], forest), false);
  const bright = parts.parts["明"] ?? [];
  assert.equal(isBuiltRight(["月", "日"], bright), true);
  assert.equal(isBuiltRight(["月", "目"], bright), false);
});

test("Stars: three for all right first, two for one miss or 70%, else one", () => {
  assert.equal(starsFor(10, 10), 3);
  assert.equal(starsFor(9, 10), 2);
  assert.equal(starsFor(7, 10), 2);
  assert.equal(starsFor(6, 10), 1);
  assert.equal(starsFor(2, 3), 2);
  assert.equal(starsFor(1, 3), 1);
});
