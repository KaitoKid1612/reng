import { z } from "zod";

import { MAX_PARTS, MIN_PARTS } from "@/lib/kanji-parts";

// The schemas of content/kanji/strokes.json and content/kanji/parts.json, both written from one
// KanjiVG release by `npm run kanji:strokes`. Kept apart from lib/kanji-strokes.ts and
// lib/kanji-parts.ts so the kanji games, which only draw already checked data, do not ship Zod to
// the browser.
const sourceSchema = z
  .object({
    name: z.literal("KanjiVG"),
    release: z.string().regex(/^r\d{8}$/u),
    url: z.url(),
    license: z.literal("CC BY-SA 3.0"),
  })
  .strict();

const han = z.string().regex(/^\p{Script=Han}$/u);

const pathData = z.string().regex(/^[Mm][-\d.,\s]+[\s\S]*$/u);

const strokesFileSchema = z
  .object({
    source: sourceSchema,
    strokes: z.record(han, z.array(pathData).min(1).max(40)),
  })
  .strict();

const partSchema = z
  .object({
    part: z.string().regex(/^.$/u),
    strokes: z.array(z.number().int().min(0)).min(1),
  })
  .strict();

const partsFileSchema = z
  .object({
    source: sourceSchema,
    parts: z.record(han, z.array(partSchema).min(MIN_PARTS).max(MAX_PARTS)),
  })
  .strict();

export type KanjiStrokesFile = z.infer<typeof strokesFileSchema>;
export type KanjiPart = z.infer<typeof partSchema>;
export type KanjiPartsFile = z.infer<typeof partsFileSchema>;

export function parseKanjiStrokes(input: unknown) {
  return strokesFileSchema.parse(input);
}

export function parseKanjiParts(input: unknown) {
  return partsFileSchema.parse(input);
}
