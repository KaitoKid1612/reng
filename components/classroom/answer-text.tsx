import { FuriganaText } from "@/components/lessons/japanese-text";
import { splitMatchPairs } from "@/lib/match-pairs";

/**
 * A learner's answer or the key as text. A matching answer ("名前 → tên · 学生 → học sinh") shows one
 * pair per line: eight pairs run together read as a paragraph nobody can check on a phone.
 */
export function AnswerText({ text }: { text: string }) {
  const pairs = splitMatchPairs(text);
  if (!pairs) {
    return <FuriganaText text={text} />;
  }
  return (
    <span className="answer-pairs">
      {pairs.map((pair, index) => (
        <span key={index}>
          <FuriganaText text={pair} />
        </span>
      ))}
    </span>
  );
}
