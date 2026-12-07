import assert from "node:assert/strict";
import { test } from "node:test";

import radicalsJson from "@/content/kanji/radicals.json";
import {
  groupByRadical,
  parsePhoneticFamilies,
  parseRadicals,
  practiceWordsOf,
  radicalForms,
} from "@/lib/jlpt-kanji";
import { KANJI_LEVEL_DATA, KANJI_RADICALS, phoneticFamilyOf } from "@/lib/kanji-data";

const levels = [KANJI_LEVEL_DATA.n5, KANJI_LEVEL_DATA.n4, KANJI_LEVEL_DATA.n3];
const all = levels.flatMap((data) => data.items);

test("every N5–N3 kanji has a radical from the catalog, and the catalog has no spare one", () => {
  const used = new Set(all.map((item) => item.radical));
  for (const item of all) {
    assert.ok(KANJI_RADICALS.has(item.radical), `${item.kanji} radical ${item.radical}`);
  }
  assert.deepEqual(
    [...KANJI_RADICALS.keys()].filter((number) => !used.has(number)),
    [],
    "unused radicals",
  );
});

test("radicals checked against Unihan stay as they were looked up", () => {
  const byKanji = new Map(all.map((item) => [item.kanji, item.radical]));
  // A sample across the common radicals (kRSUnicode, Unicode 16): a wrong edit shows up here.
  const expected: Record<string, number> = {
    休: 9,
    会: 9,
    話: 149,
    飲: 184,
    間: 169,
    聞: 128,
    社: 113,
    海: 85,
    近: 162,
    花: 140,
    思: 61,
    持: 64,
    朝: 74,
    学: 39,
    来: 75,
    医: 23,
    都: 163,
    院: 170,
    // N3, looked up the same way on 07/12/2026.
    勝: 19,
    戦: 62,
    解: 148,
    飛: 183,
    酒: 164,
    髪: 190,
    当: 58,
    処: 16,
  };
  for (const [kanji, radical] of Object.entries(expected)) {
    assert.equal(byKanji.get(kanji), radical, kanji);
  }
});

test("the catalog refuses a repeated radical", () => {
  const radicals = parseRadicals(radicalsJson);
  assert.throws(() => parseRadicals({ radicals: [...radicals, radicals[0]] }));
  const person = KANJI_RADICALS.get(9);
  assert.ok(person);
  assert.equal(radicalForms(person), "人・亻");
});

test("radical groups put meaningful radicals first and lone radicals together", () => {
  const { shared, single } = groupByRadical(KANJI_LEVEL_DATA.n4, KANJI_RADICALS);
  assert.equal(shared[0].radical.number, 9);
  assert.equal(shared[0].items.length, 11);
  const firstStructural = shared.findIndex((group) => group.radical.structural);
  if (firstStructural >= 0) {
    assert.ok(shared.slice(firstStructural).every((group) => group.radical.structural));
  }
  assert.ok(single.every((group) => group.items.length === 1));
  const counted = [...shared, ...single].reduce((total, group) => total + group.items.length, 0);
  assert.equal(counted, KANJI_LEVEL_DATA.n4.items.length);
});

test("practice by radical keeps only that radical's kanji", () => {
  const words = practiceWordsOf(KANJI_LEVEL_DATA.n5, undefined, new Map(), 85);
  assert.ok(words.length > 0);
  const radicalKanji = new Set(
    KANJI_LEVEL_DATA.n5.items.filter((item) => item.radical === 85).map((item) => item.kanji),
  );
  for (const word of words) {
    assert.ok(radicalKanji.has(word.id.split("-")[0]), word.written);
  }
});

test("sound families only join kanji that share the family's on reading", () => {
  assert.deepEqual(phoneticFamilyOf("問")?.members, ["門", "問", "聞"]);
  assert.equal(phoneticFamilyOf("一"), null);
  const family = (members: string[], reading = "モン") => ({
    families: [{ component: "門", reading, members, note: "Một nhóm để thử." }],
  });
  assert.throws(() => parsePhoneticFamilies(family(["門", "間"]), levels), /not read/);
  assert.throws(() => parsePhoneticFamilies(family(["門", "鬱"]), levels), /not an N5 or N4/);
  assert.equal(parsePhoneticFamilies(family(["門", "問"]), levels).length, 1);
});
