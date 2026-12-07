import n3 from "@/content/kanji/n3.json";
import n4 from "@/content/kanji/n4.json";
import n5 from "@/content/kanji/n5.json";
import phoneticFamilies from "@/content/kanji/phonetic-families.json";
import radicals from "@/content/kanji/radicals.json";
import {
  KANJI_LEVELS,
  lookalikeMapOf,
  parseKanjiLevel,
  parsePhoneticFamilies,
  parseRadicals,
} from "@/lib/jlpt-kanji";

import type { JlptKanjiLevelData, KanjiLevel } from "@/lib/jlpt-kanji";

// The data file of each level. A level's words may use the kanji of the levels before it in
// KANJI_LEVELS, and it lists none of them again (N4 uses N5's), so a new level is one file here.
const LEVEL_FILES: Record<KanjiLevel, unknown> = { n5, n4, n3 };

const parsedLevels = new Map<KanjiLevel, JlptKanjiLevelData>();
const lowerLevels = new Map<KanjiLevel, ReadonlySet<string>>();
{
  const known = new Set<string>();
  for (const level of KANJI_LEVELS) {
    lowerLevels.set(level, new Set(known));
    const data = parseKanjiLevel(LEVEL_FILES[level], known);
    parsedLevels.set(level, data);
    for (const item of data.items) {
      known.add(item.kanji);
    }
  }
}

function levelData(level: KanjiLevel) {
  const data = parsedLevels.get(level);
  if (!data) {
    throw new Error(`Kanji level ${level} was not parsed`);
  }
  return data;
}

export const KANJI_LEVEL_DATA: Record<KanjiLevel, JlptKanjiLevelData> = {
  n5: levelData("n5"),
  n4: levelData("n4"),
  n3: levelData("n3"),
};

const allLevels = KANJI_LEVELS.map(levelData);

/** The kanji of the levels below this one, which its words may also use. */
export function lowerLevelKanji(level: KanjiLevel) {
  return new Set(lowerLevels.get(level));
}

/** Look-alikes of every level's kanji, for exam-style "pick the kanji" options. */
export const KANJI_LOOKALIKES = lookalikeMapOf(allLevels);

/** The radical catalog by Kangxi number; every level's kanji's radical is in it. */
export const KANJI_RADICALS = new Map(
  parseRadicals(radicals).map((radical) => [radical.number, radical]),
);
for (const item of allLevels.flatMap((data) => data.items)) {
  if (!KANJI_RADICALS.has(item.radical)) {
    throw new Error(`Radical ${item.radical} of ${item.kanji} is missing from radicals.json`);
  }
}

/** Kanji that share a sound component and its on reading (門 問 聞 → モン). */
export const PHONETIC_FAMILIES = parsePhoneticFamilies(phoneticFamilies, allLevels);

/** The sound family a kanji belongs to, for its card. */
export function phoneticFamilyOf(kanji: string) {
  return PHONETIC_FAMILIES.find((family) => family.members.includes(kanji)) ?? null;
}
