import { z } from "zod";

import { blankOf, VOCAB_LEVELS, VOCAB_POS } from "@/lib/jlpt-vocab";

// The schema of content/vocab/*.json, kept apart from lib/jlpt-vocab.ts so the vocabulary
// pages, which only read already checked data, do not ship Zod to the browser.
const KANA = /^[ぁ-ゖァ-ヶー〜]+$/u;
const HAN = /\p{Script=Han}/gu;

const exampleSchema = z
  .object({
    ja: z.string().min(4).max(120),
    vi: z.string().min(2).max(160),
    choices: z.array(z.string().min(1).max(24)).length(3),
  })
  .strict();

const itemSchema = z
  .object({
    word: z.string().min(1).max(16),
    reading: z.string().regex(KANA),
    group: z.string().regex(/^[a-z][a-z0-9-]*$/),
    pos: z.enum(VOCAB_POS),
    hanViet: z.string().min(1).max(40).optional(),
    meaning: z.string().min(1).max(80),
    example: exampleSchema,
    // A near synonym the exam may swap in (しゅっぱつする ≈ でる), or a phrase with that meaning.
    similar: z.string().min(1).max(40).optional(),
    tip: z.string().min(5).max(200).optional(),
    paper: z.array(z.number().int().min(2010).max(2100)).min(1).max(2).optional(),
    // A picture from the vocabulary icon set (lib/vocab-icons.ts), only for a word it shows plainly.
    icon: z
      .string()
      .regex(/^[a-z0-9-]+$/)
      .optional(),
  })
  .strict();

const levelSchema = z
  .object({
    level: z.enum(VOCAB_LEVELS),
    groups: z
      .array(
        z
          .object({ id: z.string().regex(/^[a-z][a-z0-9-]*$/), title: z.string().min(1).max(60) })
          .strict(),
      )
      .min(1),
    items: z.array(itemSchema).min(1),
  })
  .strict();

export type JlptVocab = z.infer<typeof itemSchema>;
export type JlptVocabLevelData = z.infer<typeof levelSchema>;

/**
 * Parses one level. `allowedKanji` holds the kanji a sentence may use (Reng's kanji lists up to
 * that level), so an example never needs a character the learner has not met.
 */
export function parseVocabLevel(input: unknown, allowedKanji: ReadonlySet<string>) {
  return levelSchema
    .superRefine((data, ctx) => {
      const groupIds = new Set(data.groups.map((group) => group.id));
      const seen = new Set<string>();
      for (const [index, item] of data.items.entries()) {
        const errors: string[] = [];
        const key = `${item.word}|${item.reading}`;
        if (seen.has(key)) {
          errors.push("Duplicate word");
        }
        seen.add(key);
        if (!groupIds.has(item.group)) {
          errors.push(`Unknown group ${item.group}`);
        }
        const blanks = blankOf(item.example.ja);
        if (blanks.length !== 1) {
          errors.push("The example needs exactly one [[blank]]");
        }
        const answer = blanks[0] ?? "";
        const options = [answer, ...item.example.choices];
        if (new Set(options).size !== options.length) {
          errors.push("A wrong choice repeats the answer or another choice");
        }
        for (const text of [item.example.ja, ...item.example.choices]) {
          for (const character of text.match(HAN) ?? []) {
            if (!allowedKanji.has(character)) {
              errors.push(`${character} in "${text}" is not a kanji of this level or below`);
            }
          }
        }
        errors.forEach((message) =>
          ctx.addIssue({ code: "custom", path: ["items", index], message }),
        );
      }
      for (const group of data.groups) {
        if (!data.items.some((item) => item.group === group.id)) {
          ctx.addIssue({ code: "custom", path: ["groups"], message: `Empty group ${group.id}` });
        }
      }
    })
    .parse(input);
}
