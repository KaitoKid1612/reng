import assert from "node:assert/strict";
import { test } from "node:test";

import { KANJI_LEVELS } from "@/lib/jlpt-kanji";
import {
  kanjiCardPath,
  kanjiGroupPages,
  kanjiRadicalCardPath,
  kanjiRadicalPages,
  kanjiRadicalPath,
  legacyAnchorsOf,
  OTHER_RADICALS_ID,
  vocabTopicPages,
} from "@/lib/jlpt-list-pages";
import { VOCAB_LEVELS } from "@/lib/jlpt-vocab";
import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";
import { VOCAB_LEVEL_DATA } from "@/lib/vocab-data";

import type { ListGroupPage } from "@/lib/jlpt-list-pages";

function assertSplit<Item>(pages: readonly ListGroupPage<Item>[], items: readonly Item[]) {
  // Every item sits on exactly one page, and no page is empty.
  assert.equal(
    pages.reduce((sum, page) => sum + page.items.length, 0),
    items.length,
  );
  assert.equal(new Set(pages.flatMap((page) => page.items)).size, items.length);
  assert.ok(pages.every((page) => page.items.length > 0));
  assert.equal(new Set(pages.map((page) => page.href)).size, pages.length);
}

test("each JLPT list is one page per group, the first at the list's own address", () => {
  for (const level of KANJI_LEVELS) {
    const groups = kanjiGroupPages(level);
    assertSplit(groups, KANJI_LEVEL_DATA[level].items);
    assert.equal(groups[0].href, `/jlpt-kanji/${level}`);
    assert.equal(groups[1].href, `/jlpt-kanji/${level}/groups/${groups[1].id}`);

    const radicals = kanjiRadicalPages(level);
    assertSplit(radicals, KANJI_LEVEL_DATA[level].items);
    assert.equal(radicals[0].href, `/jlpt-kanji/${level}/radicals`);
    assert.equal(radicals.at(-1)?.id, OTHER_RADICALS_ID);
    assert.equal(radicals.at(-1)?.radical, undefined);
  }
  for (const level of VOCAB_LEVELS) {
    const topics = vocabTopicPages(level);
    assertSplit(topics, VOCAB_LEVEL_DATA[level].items);
    assert.equal(topics[0].href, `/jlpt-vocab/${level}`);
    assert.equal(topics[1].href, `/jlpt-vocab/${level}/topics/${topics[1].id}`);
  }
});

test("links to a kanji card open the page of its group or radical", () => {
  const mouth = KANJI_LEVEL_DATA.n5.items.find((item) => item.kanji === "口");
  assert.ok(mouth);
  assert.equal(kanjiCardPath("n5", mouth), "/jlpt-kanji/n5/groups/body#kanji-口");
  // 代 is under the person radical, the first radical page at N4.
  const replace = KANJI_LEVEL_DATA.n4.items.find((item) => item.kanji === "代");
  assert.ok(replace);
  assert.equal(kanjiRadicalCardPath("n4", replace), "/jlpt-kanji/n4/radicals#kanji-代");
  assert.equal(kanjiRadicalPath("n4", 9), "/jlpt-kanji/n4/radicals");
  assert.equal(kanjiRadicalPath("n4", 173), "/jlpt-kanji/n4/radicals/bo-173");
  // A radical with one kanji at the level lives on the shared last page.
  const lone = kanjiRadicalPages("n4").at(-1)?.items[0];
  assert.ok(lone);
  assert.equal(kanjiRadicalPath("n4", lone.radical), "/jlpt-kanji/n4/radicals/bo-khac");
});

test("anchors of the one-page lists lead to the page that now holds them", () => {
  const pages = kanjiGroupPages("n5");
  const targets = legacyAnchorsOf(pages, (item) => `kanji-${item.kanji}`);
  assert.equal(targets.body, "/jlpt-kanji/n5/groups/body");
  assert.equal(targets["kanji-口"], "/jlpt-kanji/n5/groups/body#kanji-口");
  // The first group is the list's page itself, so its anchors need no move.
  assert.equal(targets[pages[0].id], undefined);
  assert.equal(targets[`kanji-${pages[0].items[0].kanji}`], undefined);
});
