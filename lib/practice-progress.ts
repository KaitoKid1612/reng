// What a learner sees of their own progress while practising and right after: how many checked
// answers were right, a run of right answers, and how far a result is from the pass mark and from
// the attempt before it. Pure, so the runner, the result page and the tests share one reading.

export interface CheckedAnswer {
  isChecked: boolean;
  isCorrect: boolean;
}

// Right answers in a row that end at this question, counted back in question order over checked
// questions. It follows the set, not the order the learner checked in, so a reload shows the same.
export function correctStreakAt(answers: readonly CheckedAnswer[], index: number) {
  let streak = 0;
  for (let position = index; position >= 0; position -= 1) {
    const answer = answers[position];
    if (!answer.isChecked || !answer.isCorrect) {
      break;
    }
    streak += 1;
  }
  return streak;
}

// A run this long is worth a word of praise; two in a row is too common to mean much.
export const PRAISED_STREAK = 3;

export function tallyChecked(answers: readonly CheckedAnswer[]) {
  const checked = answers.filter((answer) => answer.isChecked);
  return { checked: checked.length, correct: checked.filter((answer) => answer.isCorrect).length };
}

export interface ScoredAttempt {
  attemptNo: number;
  score: number;
  maxScore: number;
}

export type PracticeResultTone = "perfect" | "passed" | "close" | "far";

export interface PracticeResultSummary {
  tone: PracticeResultTone;
  headline: string;
  // The points the pass mark asks for, as the grader rounds it (score × 100 ≥ pass × max).
  passPoints: number;
  // Against the attempt before this one; null on the first attempt or when the sets differ.
  change: number | null;
}

// The smallest score the grader passes: score × 100 ≥ passScore × maxScore.
export function pointsToPass(passScore: number, maxScore: number) {
  return Math.ceil((passScore * maxScore) / 100);
}

/**
 * The headline of a practice result: praise when it passes, otherwise how many points are still
 * missing, so a low score reads as a gap to close rather than only a percentage.
 */
export function summarizePracticeResult(
  attempt: ScoredAttempt & { passed: boolean },
  passScore: number,
  previous: ScoredAttempt | null,
): PracticeResultSummary {
  const passPoints = pointsToPass(passScore, attempt.maxScore);
  const change =
    previous && previous.maxScore === attempt.maxScore ? attempt.score - previous.score : null;
  if (attempt.score >= attempt.maxScore) {
    return { tone: "perfect", headline: "Đúng hết, xuất sắc!", passPoints, change };
  }
  if (attempt.passed) {
    return { tone: "passed", headline: "Đạt rồi!", passPoints, change };
  }
  const missing = passPoints - attempt.score;
  // `passed` was decided at grading; a pass score the teacher lowered since leaves no gap to name.
  if (missing <= 0) {
    return { tone: "close", headline: "Chưa đạt", passPoints, change };
  }
  // Within a fifth of the set of passing, one more go is likely to make it.
  const tone = missing <= Math.max(1, Math.ceil(attempt.maxScore / 5)) ? "close" : "far";
  return { tone, headline: `Còn ${missing} điểm nữa là đạt`, passPoints, change };
}

// "Tăng 3 điểm so với lượt 1", with what the score is compared against.
export function describeScoreChange(change: number, against: string) {
  if (change > 0) {
    return `Tăng ${change} điểm so với ${against}`;
  }
  return change < 0 ? `Giảm ${-change} điểm so với ${against}` : `Bằng ${against}`;
}
