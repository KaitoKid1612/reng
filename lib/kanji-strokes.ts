import { z } from "zod";

// Stroke order from KanjiVG (CC BY-SA 3.0, credited on /sources): each kanji's strokes in writing
// order, as SVG path data on KanjiVG's 109 × 109 grid. Written by `npm run kanji:strokes`.
export const KANJI_STROKE_GRID = 109;

const pathData = z.string().regex(/^[Mm][-\d.,\s]+[\s\S]*$/u);

const strokesFileSchema = z
  .object({
    source: z
      .object({
        name: z.literal("KanjiVG"),
        release: z.string().regex(/^r\d{8}$/u),
        url: z.url(),
        license: z.literal("CC BY-SA 3.0"),
      })
      .strict(),
    strokes: z.record(z.string().regex(/^\p{Script=Han}$/u), z.array(pathData).min(1).max(40)),
  })
  .strict();

export type KanjiStrokesFile = z.infer<typeof strokesFileSchema>;

export function parseKanjiStrokes(input: unknown) {
  return strokesFileSchema.parse(input);
}

/** Where a stroke starts, for its number: the first point of its path. */
export function strokeStart(path: string) {
  const match = /^[Mm]\s*(-?[\d.]+)[\s,]*(-?[\d.]+)/u.exec(path);
  if (!match) {
    throw new Error(`A stroke path has no starting point: ${path.slice(0, 20)}`);
  }
  return { x: Number(match[1]), y: Number(match[2]) };
}

/**
 * Each kanji's strokes from a KanjiVG XML release: the plain form of a character only (KanjiVG also
 * keeps variants such as 0571f-Kaisho), with its strokes in the order of their `-s<n>` numbers.
 */
export function extractKanjiVgStrokes(xml: string, characters: readonly string[]) {
  const wanted = new Set(characters);
  const strokes = new Map<string, string[]>();
  for (const block of xml.matchAll(/<kanji id="kvg:kanji_([0-9a-f]{5})">([\s\S]*?)<\/kanji>/gu)) {
    const character = String.fromCodePoint(Number.parseInt(block[1], 16));
    if (!wanted.has(character)) {
      continue;
    }
    const paths = [...block[2].matchAll(/<path id="[^"]*-s(\d+)"[^>]*?\sd="([^"]+)"/gu)]
      .map((path) => ({ number: Number(path[1]), data: path[2].replace(/\s+/gu, " ").trim() }))
      .sort((first, second) => first.number - second.number);
    const isNumbered = paths.every((path, index) => path.number === index + 1);
    if (!paths.length || !isNumbered) {
      throw new Error(`KanjiVG has no complete stroke list for ${character}`);
    }
    strokes.set(
      character,
      paths.map((path) => path.data),
    );
  }
  const result: Record<string, string[]> = {};
  const missing: string[] = [];
  for (const character of characters) {
    const paths = strokes.get(character);
    if (paths) {
      result[character] = paths;
    } else {
      missing.push(character);
    }
  }
  if (missing.length) {
    throw new Error(`KanjiVG has no strokes for ${missing.join(" ")}`);
  }
  return result;
}
