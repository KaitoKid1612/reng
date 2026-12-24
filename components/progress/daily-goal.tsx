"use client";

import {
  markGoalCelebrated,
  saveDailyGoal,
  useDailyGoal,
  useGoalCelebrated,
  usePracticeTally,
} from "@/components/progress/practice-tally";
import { Celebration } from "@/components/ui/score-ring";
import { DAILY_GOALS, describeGoal, parseDailyGoal } from "@/lib/daily-goal";

import type { CSSProperties, ReactNode } from "react";

interface DailyGoalProps {
  // Questions answered today on the server's record; the browser adds its own practice.
  answeredToday: number;
}

function useGoalProgress(answeredToday: number) {
  const done = answeredToday + usePracticeTally();
  const goal = useDailyGoal();
  return { done, goal, ...describeGoal(done, goal) };
}

interface GoalRingProps {
  progress: ReturnType<typeof useGoalProgress>;
  children?: ReactNode;
}

function GoalRing({ progress, children }: GoalRingProps) {
  const { done, goal, percent, isReached } = progress;
  return (
    <div
      className="score-ring"
      data-band={isReached ? "perfect" : "good"}
      style={{ "--score": percent } as CSSProperties}
      role="img"
      aria-label={`${done} trên ${goal} câu`}
    >
      <span aria-hidden="true">
        {done}
        <small>/{goal}</small>
      </span>
      {children}
    </div>
  );
}

/** The ring in small beside the greeting on a phone, where the goal card is a scroll away. */
export function DailyGoalLink({ answeredToday }: DailyGoalProps) {
  const progress = useGoalProgress(answeredToday);
  return (
    <a
      href="#daily-goal-title"
      className="daily-goal-link"
      aria-label={`Mục tiêu hôm nay: ${progress.done}/${progress.goal} câu`}
    >
      <GoalRing progress={progress} />
    </a>
  );
}

/** The small ring's room while the day loads, so a long greeting does not wrap when it arrives. */
export function DailyGoalLinkRoom() {
  return (
    <span className="daily-goal-link" aria-hidden="true">
      <span className="score-ring" />
    </span>
  );
}

interface DailyGoalCardProps extends DailyGoalProps {
  // Off where the learner only looks at the goal, such as beside a result.
  isAdjustable?: boolean;
}

/** Today's questions as a ring that closes at the learner's goal, which they choose here. */
export function DailyGoal({ answeredToday, isAdjustable = true }: DailyGoalCardProps) {
  const progress = useGoalProgress(answeredToday);
  const isCelebrated = useGoalCelebrated();
  return (
    <section className="daily-goal" aria-labelledby="daily-goal-title">
      <GoalRing progress={progress}>
        {progress.isReached && !isCelebrated && (
          <div onAnimationEnd={markGoalCelebrated}>
            <Celebration />
          </div>
        )}
      </GoalRing>
      <div>
        <h2 id="daily-goal-title">Mục tiêu hôm nay</h2>
        <p>{progress.message}</p>
        {isAdjustable && (
          <label className="daily-goal-choice">
            Mỗi ngày{" "}
            <select
              value={progress.goal}
              onChange={(event) => saveDailyGoal(parseDailyGoal(event.target.value))}
            >
              {DAILY_GOALS.map((option) => (
                <option key={option} value={option}>
                  {option} câu
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
    </section>
  );
}
