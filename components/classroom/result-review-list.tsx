import { ResultReview } from "@/components/classroom/result-review";
import { ResultRow } from "@/components/classroom/result-row";
import { JLPT_SECTION_SHORT_LABELS } from "@/lib/jlpt";

import type { GrammarLinks } from "@/lib/grammar-links";
import type { ResultItem } from "@/lib/server/assignments";

interface ResultReviewListProps {
  /** The answers to review with their numbers in the whole attempt (a filter may hide others). */
  items: readonly { item: ResultItem; number: number }[];
  grammarLinks?: GrammarLinks;
}

// The graded answers of one attempt, reviewed a question at a time (components/classroom/
// result-review.tsx). Each answer is rendered here, on the server, and handed over as is.
export function ResultReviewList({ items, grammarLinks }: ResultReviewListProps) {
  return (
    <ResultReview
      // A different set of answers (a filter) starts the review again from its first wrong one.
      key={items.map(({ number }) => number).join(",")}
      entries={items.map(({ item, number }) => ({
        id: item.view.id,
        number,
        isCorrect: item.isCorrect,
        isBlank: !item.answerText,
        sectionLabel: item.section ? JLPT_SECTION_SHORT_LABELS[item.section] : null,
        node: <ResultRow item={item} number={number} grammarLinks={grammarLinks} />,
      }))}
    />
  );
}
