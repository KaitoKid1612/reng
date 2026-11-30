import n4 from "@/content/kanji/n4.json";
import n5 from "@/content/kanji/n5.json";
import phoneticFamilies from "@/content/kanji/phonetic-families.json";
import radicals from "@/content/kanji/radicals.json";
import {
  lookalikeMapOf,
  parseKanjiLevel,
  parsePhoneticFamilies,
  parseRadicals,
} from "@/lib/jlpt-kanji";

import type { JlptKanjiLevelData, KanjiLevel } from "@/lib/jlpt-kanji";

// N4 words may use N5 kanji; N4 lists none of them again.
const n5Level = parseKanjiLevel(n5);
const n4Level = parseKanjiLevel(n4, new Set(n5Level.items.map((item) => item.kanji)));

export const KANJI_LEVEL_DATA: Record<KanjiLevel, JlptKanjiLevelData> = {
  n5: n5Level,
  n4: n4Level,
};

/** The kanji of the levels below this one, which its words may also use. */
export function lowerLevelKanji(level: KanjiLevel) {
  return level === "n4" ? new Set(n5Level.items.map((item) => item.kanji)) : new Set<string>();
}

/** Look-alikes of every N5 and N4 kanji, for exam-style "pick the kanji" options. */
export const KANJI_LOOKALIKES = lookalikeMapOf([n5Level, n4Level]);

/** The radical catalog by Kangxi number; every N5 and N4 kanji's radical is in it. */
export const KANJI_RADICALS = new Map(
  parseRadicals(radicals).map((radical) => [radical.number, radical]),
);
for (const item of [...n5Level.items, ...n4Level.items]) {
  if (!KANJI_RADICALS.has(item.radical)) {
    throw new Error(`Radical ${item.radical} of ${item.kanji} is missing from radicals.json`);
  }
}

/** Kanji that share a sound component and its on reading (門 問 聞 → モン). */
export const PHONETIC_FAMILIES = parsePhoneticFamilies(phoneticFamilies, [n5Level, n4Level]);

/** The sound family a kanji belongs to, for its card. */
export function phoneticFamilyOf(kanji: string) {
  return PHONETIC_FAMILIES.find((family) => family.members.includes(kanji)) ?? null;
}
