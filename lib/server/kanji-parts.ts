import "server-only";

import partsFile from "@/content/kanji/parts.json";
import { KANJI_LEVELS } from "@/lib/jlpt-kanji";
import { KANJI_LEVEL_DATA, KANJI_RADICALS } from "@/lib/kanji-data";
import { createBuildRounds } from "@/lib/kanji-parts";
import { parseKanjiParts } from "@/lib/kanji-vg-schema";

import type { KanjiLevel } from "@/lib/jlpt-kanji";

const kanjiParts = parseKanjiParts(partsFile);

// A part's short name: the radical's (亻 → Nhân), else the Hán Việt of the kanji it is (白 → Bạch).
const partNames = new Map<string, string>();
for (const level of KANJI_LEVELS) {
  for (const item of KANJI_LEVEL_DATA[level].items) {
    partNames.set(item.kanji, item.hanViet);
  }
}
for (const radical of KANJI_RADICALS.values()) {
  for (const form of [radical.char, ...(radical.variants ?? [])]) {
    partNames.set(form, radical.name);
  }
}

export function partsOf(character: string) {
  return kanjiParts.parts[character] ?? [];
}

export function partNameOf(part: string) {
  return partNames.get(part) ?? null;
}

/** Characters of a level, or of one of its groups, that the "ghép chữ" game can ask. */
export function buildableKanji(level: KanjiLevel, groupId?: string) {
  return KANJI_LEVEL_DATA[level].items.filter(
    (item) => kanjiParts.parts[item.kanji] && (!groupId || item.group === groupId),
  );
}

/** A game's rounds: the level's (or group's) characters, with parts of the level as decoys. */
export function buildRoundsFor(level: KanjiLevel, groupId?: string) {
  const pool = KANJI_LEVEL_DATA[level].items.flatMap((item) =>
    (kanjiParts.parts[item.kanji] ?? []).map((part) => part.part),
  );
  return createBuildRounds(buildableKanji(level, groupId), kanjiParts.parts, pool, partNameOf);
}
