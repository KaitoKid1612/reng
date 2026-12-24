import { Check, X } from "lucide-react";

import type { ReactNode } from "react";

interface AnswerVerdictProps {
  isCorrect: boolean;
  // What follows the verdict: the word with its meaning, an example, what happens next.
  children?: ReactNode;
}

/**
 * The box after an answer, the same in every practice. Only the verdict and the edge take the
 * colour of the outcome: an explanation set in red hides the word the learner should look at.
 */
export function AnswerVerdict({ isCorrect, children }: AnswerVerdictProps) {
  return (
    <div
      className={`answer-feedback ${isCorrect ? "feedback-correct" : "feedback-wrong"}`}
      role="status"
    >
      {isCorrect ? <Check size={20} aria-hidden="true" /> : <X size={20} aria-hidden="true" />}
      <div>
        <p className="answer-verdict">{isCorrect ? "Đúng rồi!" : "Chưa đúng."}</p>
        {children}
      </div>
    </div>
  );
}
