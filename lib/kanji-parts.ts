import { z } from "zod";

import { meaningLabel, shuffle } from "@/lib/kanji-learning";

import type { JlptKanji } from "@/lib/jlpt-kanji";

// The parts each kanji is built from, for the "ghép chữ" game: KanjiVG's top-level components of
// the character (明 → 日 + 月), each with the strokes it is drawn with (0-based, in writing order).
// Written by `npm run kanji:strokes` with content/kanji/strokes.json, from the same release.

const MIN_PARTS = 2;
const MAX_PARTS = 4;

const partSchema = z
  .object({
    part: z.string().regex(/^.$/u),
    strokes: z.array(z.number().int().min(0)).min(1),
  })
  .strict();

const partsFileSchema = z
  .object({
    source: z
      .object({
        name: z.literal("KanjiVG"),
        release: z.string().regex(/^r\d{8}$/u),
        url: z.url(),
        license: z.literal("CC BY-SA 3.0"),
      })
      .strict(),
    parts: z.record(
      z.string().regex(/^\p{Script=Han}$/u),
      z.array(partSchema).min(MIN_PARTS).max(MAX_PARTS),
    ),
  })
  .strict();

export type KanjiPart = z.infer<typeof partSchema>;
export type KanjiPartsFile = z.infer<typeof partsFileSchema>;

export function parseKanjiParts(input: unknown) {
  return partsFileSchema.parse(input);
}

/**
 * Whether a part can be shown on a tile: one character every Japanese font draws (CJK ideographs,
 * radical forms such as 亻 ⻌, katakana such as マ). KanjiVG also names parts with rare extension
 * characters (𠂊 㐬) or its own codes (CDP-8BC4); a kanji with such a part stays out of the game.
 */
export function isShowablePart(part: string) {
  const characters = [...part];
  if (characters.length !== 1) {
    return false;
  }
  const code = characters[0].codePointAt(0) ?? 0;
  return (
    (code >= 0x4e00 && code <= 0x9fff) ||
    (code >= 0x2e80 && code <= 0x2fdf) ||
    (code >= 0x30a0 && code <= 0x30ff)
  );
}

/**
 * The top-level parts of each kanji in a KanjiVG XML release, for those that split cleanly into two
 * to four showable parts: every stroke inside a named component, a component cut in two (囗 around
 * 玉 in 国) counted once. Characters that do not split are left out.
 */
export function extractKanjiVgParts(xml: string, characters: readonly string[]) {
  const wanted = new Set(characters);
  const result: Record<string, KanjiPart[]> = {};
  for (const block of xml.matchAll(/<kanji id="kvg:kanji_([0-9a-f]{5})">([\s\S]*?)<\/kanji>/gu)) {
    const character = String.fromCodePoint(Number.parseInt(block[1], 16));
    if (!wanted.has(character)) {
      continue;
    }
    const parts: { part: string | null; strokes: number[] }[] = [];
    let depth = 0;
    let current: { part: string | null; strokes: number[] } | null = null;
    for (const token of block[2].matchAll(/<g([^>]*)>|<\/g>|<path id="[^"]*-s(\d+)"/gu)) {
      if (token[0] === "</g>") {
        depth--;
        if (depth === 1) {
          current = null;
        }
      } else if (token[0].startsWith("<g")) {
        depth++;
        if (depth === 2) {
          const part = /kvg:element="([^"]+)"/u.exec(token[1])?.[1] ?? null;
          const piece = /kvg:part="(\d+)"/u.exec(token[1])?.[1];
          const earlier =
            part && piece && piece !== "1" ? parts.find((item) => item.part === part) : undefined;
          current = earlier ?? { part, strokes: [] };
          if (!earlier) {
            parts.push(current);
          }
        }
      } else if (depth >= 2 && current) {
        current.strokes.push(Number(token[2]) - 1);
      } else {
        parts.push({ part: null, strokes: [Number(token[2]) - 1] });
      }
    }
    const isClean =
      parts.length >= MIN_PARTS &&
      parts.length <= MAX_PARTS &&
      parts.every((item) => item.part !== null && isShowablePart(item.part));
    if (isClean) {
      result[character] = parts.map((item) => ({
        part: item.part ?? "",
        strokes: [...item.strokes].sort((first, second) => first - second),
      }));
    }
  }
  return result;
}

// Tiles in one round: the character's parts and enough other parts to fill the board.
export const BUILD_TILES = 6;
export const BUILD_ROUNDS = 10;

export interface BuildTile {
  part: string;
  // A short name under the tile: the radical's Hán Việt name, or the part's own when it is a kanji.
  name: string | null;
}

export interface BuildRound {
  kanji: string;
  prompt: string;
  tip: string;
  // The character's parts in KanjiVG order, each with its strokes, for drawing it in colours.
  parts: KanjiPart[];
  tiles: BuildTile[];
}

/**
 * Rounds of the game for the given characters (those with parts), in a random order: each shows
 * the character's meaning and Hán Việt and six tiles: a tile for each of its parts and parts of
 * other characters of the level that it does not use.
 */
export function createBuildRounds(
  items: readonly JlptKanji[],
  partsOf: Readonly<Record<string, readonly KanjiPart[]>>,
  pool: readonly string[],
  nameOf: (part: string) => string | null,
  random: () => number = Math.random,
  count = BUILD_ROUNDS,
): BuildRound[] {
  const playable = items.filter((item) => partsOf[item.kanji]);
  return shuffle(playable, random)
    .slice(0, count)
    .map((item) => {
      const parts = [...(partsOf[item.kanji] ?? [])];
      const own = new Set(parts.map((part) => part.part));
      const others = shuffle(
        [...new Set(pool)].filter((part) => !own.has(part)),
        random,
      ).slice(0, Math.max(0, BUILD_TILES - parts.length));
      // A part used twice (木 in 林) has a tile for each time.
      const tiles = [...parts.map((part) => part.part), ...others];
      return {
        kanji: item.kanji,
        prompt: meaningLabel(item),
        tip: item.tip,
        parts,
        tiles: shuffle(tiles, random).map((part) => ({ part, name: nameOf(part) })),
      };
    });
}

/** Whether the parts picked, in any order, are exactly the character's parts, each as often. */
export function isBuiltRight(picked: readonly string[], parts: readonly KanjiPart[]) {
  const wanted = parts.map((part) => part.part).sort();
  const given = [...picked].sort();
  return wanted.length === given.length && wanted.every((part, index) => part === given[index]);
}
