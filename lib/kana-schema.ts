import { z } from "zod";

import { KANA_GROUPS, KANA_SCRIPTS } from "@/lib/kana";

// The schema of content/kana.json and the audio manifest, kept apart from lib/kana.ts so the kana
// pages, which only read already checked data, do not ship Zod to the browser.
const itemSchema = z
  .object({
    id: z.string().regex(/^[hk]-[a-z]+$/),
    script: z.enum(KANA_SCRIPTS),
    group: z.enum(KANA_GROUPS),
    row: z.number().int().min(0),
    column: z.number().int().min(0).max(4),
    kana: z.string().min(1).max(2),
    acceptedRomaji: z.array(z.string().regex(/^[a-z]+(?:')?$/)).min(1),
    audio: z.null(),
    strokes: z.array(z.string()),
  })
  .strict();

export const kanaSchema = z
  .object({
    schemaVersion: z.literal(1),
    items: z.array(itemSchema).length(208),
  })
  .strict()
  .superRefine(({ items }, ctx) => {
    const ids = new Set<string>();
    const coordinates = new Set<string>();
    const characters = new Set<string>();
    for (const [index, item] of items.entries()) {
      const coordinate = `${item.script}/${item.group}/${item.row}/${item.column}`;
      const errors: string[] = [];
      if (ids.has(item.id)) {
        errors.push("Duplicate kana ID");
      }
      if (coordinates.has(coordinate)) {
        errors.push("Duplicate grid position");
      }
      if (characters.has(item.kana)) {
        errors.push("Duplicate kana character");
      }
      const isHiragana = item.script === "hiragana";
      if (!(isHiragana ? /^[ぁ-ゖ]+$/u : /^[ァ-ヶ]+$/u).test(item.kana)) {
        errors.push("Character does not match its script");
      }
      if (!item.id.startsWith(isHiragana ? "h-" : "k-")) {
        errors.push("ID prefix does not match its script");
      }
      if (item.group === "yoon" && item.column > 2) {
        errors.push("Contracted sounds must use three columns");
      }
      if (new Set(item.acceptedRomaji).size !== item.acceptedRomaji.length) {
        errors.push("Duplicate accepted romaji");
      }
      errors.forEach((message) =>
        ctx.addIssue({ code: "custom", path: ["items", index], message }),
      );
      ids.add(item.id);
      coordinates.add(coordinate);
      characters.add(item.kana);
    }
    const expected = { basic: 46, dakuten: 20, handakuten: 5, yoon: 33 };
    for (const script of KANA_SCRIPTS) {
      for (const group of KANA_GROUPS) {
        if (
          items.filter((item) => item.script === script && item.group === group).length !==
          expected[group]
        ) {
          ctx.addIssue({
            code: "custom",
            message: `Unexpected item count for ${script}/${group}`,
          });
        }
      }
    }
  });

export const manifestSchema = z
  .object({
    schemaVersion: z.literal(1),
    assets: z.record(z.string(), z.string().regex(/^[a-f0-9]{32}$/)),
  })
  .strict();

export type KanaItem = z.infer<typeof itemSchema>;
