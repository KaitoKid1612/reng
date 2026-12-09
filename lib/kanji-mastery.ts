import type { JlptKanji } from "@/lib/jlpt-kanji";
import type { SchedulerState } from "@/lib/srs";

// How well a learner knows each kanji, from its review card: the FSRS stability is roughly the
// days the character can wait before it is likely forgotten. A character climbs as its reviews
// go well and falls back after a lapse, the way a learner's own sense of "thuộc" does.

export const MASTERY_STAGES = ["unseen", "new", "learning", "known", "lasting"] as const;
export type MasteryStage = (typeof MASTERY_STAGES)[number];

export const MASTERY_LABELS: Record<MasteryStage, string> = {
  unseen: "Chưa học",
  new: "Mới học",
  learning: "Đang nhớ",
  known: "Đã thuộc",
  lasting: "Thuộc lâu",
};

export const MASTERY_HINTS: Record<MasteryStage, string> = {
  unseen: "chưa có trong lịch ôn",
  new: "nhớ được dưới 1 tuần",
  learning: "nhớ được 1 tuần đến 1 tháng",
  known: "nhớ được 1 đến 4 tháng",
  lasting: "nhớ được hơn 4 tháng",
};

// Stability, in days, from which a character reaches each stage.
const LEARNING_FROM_DAYS = 7;
const KNOWN_FROM_DAYS = 30;
const LASTING_FROM_DAYS = 120;

export function masteryStageOf(state: Pick<SchedulerState, "stability"> | null): MasteryStage {
  if (!state) {
    return "unseen";
  }
  if (state.stability >= LASTING_FROM_DAYS) {
    return "lasting";
  }
  if (state.stability >= KNOWN_FROM_DAYS) {
    return "known";
  }
  return state.stability >= LEARNING_FROM_DAYS ? "learning" : "new";
}

/** Whether a stage counts as knowing the character: the goal of a group. */
export function isMastered(stage: MasteryStage) {
  return stage === "known" || stage === "lasting";
}

export interface MasterySummary {
  counts: Record<MasteryStage, number>;
  total: number;
  mastered: number;
}

/** How many of the characters stand at each stage. */
export function summarizeMastery(
  items: readonly JlptKanji[],
  stages: Readonly<Record<string, MasteryStage>>,
): MasterySummary {
  const counts = Object.fromEntries(MASTERY_STAGES.map((stage) => [stage, 0])) as Record<
    MasteryStage,
    number
  >;
  for (const item of items) {
    counts[stages[item.kanji] ?? "unseen"]++;
  }
  return {
    counts,
    total: items.length,
    mastered: counts.known + counts.lasting,
  };
}
