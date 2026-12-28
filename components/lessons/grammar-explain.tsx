import { JapaneseText } from "@/components/lessons/japanese-text";
import { explainPoints } from "@/lib/grammar-search";

// A grammar explanation one sentence per line, so its parts (use, how to join, how to ask) read
// as a list rather than one block. A single sentence stays a paragraph.
export function GrammarExplain({
  text,
  className = "grammar-points",
}: {
  text: string;
  className?: string;
}) {
  const points = explainPoints(text);
  if (points.length < 2) {
    return (
      <p className={className}>
        <JapaneseText text={text} />
      </p>
    );
  }
  return (
    <ul className={className}>
      {points.map((point, index) => (
        <li key={index}>
          <JapaneseText text={point} />
        </li>
      ))}
    </ul>
  );
}
