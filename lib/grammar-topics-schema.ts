import { z } from "zod";

// The schema of content/grammar-topics.json. tests/grammar-topics.test.ts parses the committed
// file with it; lib/grammar-topics.ts reads the file as is.
const text = z.string().trim().min(1);

export const topicFileSchema = z
  .object({
    topics: z.array(
      z
        .object({
          id: z.string().regex(/^[a-z0-9-]+$/),
          title: text,
          summary: text,
          concepts: z.array(z.array(text).min(1)).min(1),
        })
        .strict(),
    ),
    comparisons: z.array(
      z
        .object({
          topic: text,
          title: text,
          tip: text,
          columns: z.array(text).min(2),
          rows: z.array(
            z.object({ concepts: z.array(text).min(1), cells: z.array(text).min(2) }).strict(),
          ),
        })
        .strict(),
    ),
  })
  .strict();

export type GrammarTopicFile = z.infer<typeof topicFileSchema>;
