import { groupByRadical, radicalForms } from "@/lib/jlpt-kanji";
import { KANJI_LEVEL_DATA, KANJI_RADICALS } from "@/lib/kanji-data";
import { VOCAB_LEVEL_DATA } from "@/lib/vocab-data";

import type { JlptKanji, KanjiLevel, KanjiRadical } from "@/lib/jlpt-kanji";
import type { JlptVocab, VocabLevel } from "@/lib/jlpt-vocab";

/*
 * The JLPT word and kanji lists are one static page per group (a topic, or a radical), so a page
 * carries one group's cards instead of a whole level's: N3 kanji in one page was 2 MB of HTML and
 * 15 000 elements for a reader who looks at one group. The first group stays at the list's own
 * address, the others sit under it, and every link to a group or a card is built here.
 */

export interface ListGroupPage<Item> {
  id: string;
  title: string;
  href: string;
  items: readonly Item[];
}

export interface RadicalGroupPage extends ListGroupPage<JlptKanji> {
  // Absent for the last page, which gathers the radicals with a single kanji at the level.
  radical?: KanjiRadical;
}

export const OTHER_RADICALS_ID = "bo-khac";

function pagesOf<Item, Group extends { id: string; title: string }>(
  groups: readonly Group[],
  items: readonly Item[],
  groupOf: (item: Item) => string,
  listPath: string,
  groupsPath: string,
) {
  return groups.map((group, index) => ({
    ...group,
    href: index === 0 ? listPath : `${groupsPath}/${group.id}`,
    items: items.filter((item) => groupOf(item) === group.id),
  }));
}

function findPage<Page extends { id: string }>(pages: readonly Page[], id: string) {
  return pages.find((page) => page.id === id);
}

const vocabPages = new Map<VocabLevel, ListGroupPage<JlptVocab>[]>();

/** A level's words, one page per topic. */
export function vocabTopicPages(level: VocabLevel) {
  let pages = vocabPages.get(level);
  if (!pages) {
    const data = VOCAB_LEVEL_DATA[level];
    pages = pagesOf(
      data.groups,
      data.items,
      (item) => item.group,
      `/jlpt-vocab/${level}`,
      `/jlpt-vocab/${level}/topics`,
    );
    vocabPages.set(level, pages);
  }
  return pages;
}

export function vocabTopicPage(level: VocabLevel, id: string) {
  return findPage(vocabTopicPages(level), id);
}

const kanjiPages = new Map<KanjiLevel, ListGroupPage<JlptKanji>[]>();

/** A level's kanji, one page per topic group. */
export function kanjiGroupPages(level: KanjiLevel) {
  let pages = kanjiPages.get(level);
  if (!pages) {
    const data = KANJI_LEVEL_DATA[level];
    pages = pagesOf(
      data.groups,
      data.items,
      (item) => item.group,
      `/jlpt-kanji/${level}`,
      `/jlpt-kanji/${level}/groups`,
    );
    kanjiPages.set(level, pages);
  }
  return pages;
}

export function kanjiGroupPage(level: KanjiLevel, id: string) {
  return findPage(kanjiGroupPages(level), id);
}

const radicalPages = new Map<KanjiLevel, RadicalGroupPage[]>();

/**
 * A level's kanji, one page per radical that has two or more of them, then one page for the
 * radicals with a single kanji at the level.
 */
export function kanjiRadicalPages(level: KanjiLevel) {
  let pages = radicalPages.get(level);
  if (!pages) {
    const { shared, single } = groupByRadical(KANJI_LEVEL_DATA[level], KANJI_RADICALS);
    const groups = [
      ...shared.map(({ radical, items }) => ({
        id: `bo-${radical.number}`,
        // The forms a learner meets inside characters (亻, 氵, 辶), not only the Kangxi one.
        title: `${radicalForms(radical)} ${radical.name}`,
        radical,
        items,
      })),
      { id: OTHER_RADICALS_ID, title: "Bộ khác", items: single.flatMap((group) => group.items) },
    ];
    pages = groups.map((group, index) => ({
      ...group,
      href:
        index === 0 ? `/jlpt-kanji/${level}/radicals` : `/jlpt-kanji/${level}/radicals/${group.id}`,
    }));
    radicalPages.set(level, pages);
  }
  return pages;
}

export function kanjiRadicalPage(level: KanjiLevel, id: string) {
  return findPage(kanjiRadicalPages(level), id);
}

function cardPath<Item>(
  pages: readonly ListGroupPage<Item>[],
  item: Item,
  anchor: string,
  fallback: string,
) {
  const page = pages.find((candidate) => candidate.items.includes(item));
  return `${page?.href ?? fallback}#${anchor}`;
}

/** The card of a kanji in its level's topic list. */
export function kanjiCardPath(level: KanjiLevel, item: JlptKanji) {
  return cardPath(kanjiGroupPages(level), item, `kanji-${item.kanji}`, `/jlpt-kanji/${level}`);
}

/** The card of a kanji in its level's radical list. */
export function kanjiRadicalCardPath(level: KanjiLevel, item: JlptKanji) {
  return cardPath(
    kanjiRadicalPages(level),
    item,
    `kanji-${item.kanji}`,
    `/jlpt-kanji/${level}/radicals`,
  );
}

/** The page of the radical with this Kangxi number, or the shared last page for a lone kanji. */
export function kanjiRadicalPath(level: KanjiLevel, radicalNumber: number) {
  const pages = kanjiRadicalPages(level);
  return (
    findPage(pages, `bo-${radicalNumber}`)?.href ??
    findPage(pages, OTHER_RADICALS_ID)?.href ??
    `/jlpt-kanji/${level}/radicals`
  );
}

/**
 * Addresses that used to work on the one-page list (#<group> and #<card> anchors), mapped to the
 * group page that now holds them. The first page sends a reader who follows an old link there.
 */
export function legacyAnchorsOf<Item>(
  pages: readonly ListGroupPage<Item>[],
  anchorOf: (item: Item) => string,
) {
  const targets: Record<string, string> = {};
  for (const page of pages.slice(1)) {
    targets[page.id] = page.href;
    for (const item of page.items) {
      const anchor = anchorOf(item);
      targets[anchor] = `${page.href}#${anchor}`;
    }
  }
  return targets;
}
