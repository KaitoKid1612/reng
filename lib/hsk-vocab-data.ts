import { z } from "zod";

import hsk1 from "@/content/vocab/hsk1.json";
import { hskLessonHref } from "@/lib/hsk-vocab";

const text = z.string().trim().min(1);

const hskVocabSchema = z
  .object({
    level: z.literal("hsk1"),
    lessons: z.array(z.object({ lesson: z.number().int().positive(), title: text }).strict()),
    items: z.array(
      z
        .object({
          id: z.string().regex(/^[a-z0-9-]+$/),
          lesson: z.number().int().positive(),
          word: text,
          reading: text,
          hanViet: text,
          meaning: text,
          example: z.object({ text, reading: text, meaning: text }).strict(),
        })
        .strict(),
    ),
  })
  .strict();

export const HSK1_VOCAB = hskVocabSchema.parse(hsk1);

/** The word list, one page per lesson of the course. */
export const HSK1_VOCAB_PAGES = HSK1_VOCAB.lessons.map((group) => ({
  ...group,
  id: `bai-${group.lesson}`,
  href: hskLessonHref(group.lesson),
  items: HSK1_VOCAB.items.filter((item) => item.lesson === group.lesson),
}));
