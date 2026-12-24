// Medals for the long run, beside today's goal and this week's stamps. Each one counts work already
// done, so a week without study never takes a medal away and there is nothing to lose, only the
// next step to reach.

export const MEDAL_TIERS = ["Đồng", "Bạc", "Vàng", "Kim cương"] as const;

export type AchievementId = "sets" | "perfect" | "mistakes" | "cards" | "lessons" | "exams";

interface AchievementRule {
  id: AchievementId;
  name: string;
  // Reads after the count: "12 bài đã nộp".
  unit: string;
  // The counts that earn the four medals.
  steps: readonly [number, number, number, number];
}

const RULES: readonly AchievementRule[] = [
  { id: "sets", name: "Chăm làm bài", unit: "bài đã nộp", steps: [1, 10, 40, 120] },
  { id: "perfect", name: "Điểm tuyệt đối", unit: "bài đúng hết", steps: [1, 5, 20, 60] },
  { id: "mistakes", name: "Biết sửa sai", unit: "câu sai đã thuộc", steps: [5, 30, 100, 300] },
  { id: "cards", name: "Kho thẻ nhớ", unit: "thẻ trong lịch ôn", steps: [10, 50, 200, 600] },
  { id: "lessons", name: "Ham đọc bài", unit: "bài đã đọc", steps: [1, 5, 15, 30] },
  { id: "exams", name: "Quen phòng thi", unit: "đề thi thử", steps: [1, 3, 6, 12] },
];

export interface Achievement {
  id: AchievementId;
  name: string;
  unit: string;
  count: number;
  // Medals earned so far, 0–4.
  tier: number;
  // The best medal earned, null before the first.
  tierName: string | null;
  // The count that earns the next medal; null once the last is earned.
  nextStep: number | null;
  nextTierName: string | null;
  // How far the count is on the way to the next medal, 0–100.
  percent: number;
}

/** The learner's medals; a count left out (mock exams in a Chinese class) has no medal to earn. */
export function listAchievements(
  counts: Readonly<Partial<Record<AchievementId, number>>>,
): Achievement[] {
  return RULES.flatMap(({ id, name, unit, steps }) => {
    const count = counts[id];
    if (count === undefined) {
      return [];
    }
    const tier = steps.filter((step) => count >= step).length;
    const nextStep = steps[tier] ?? null;
    return [
      {
        id,
        name,
        unit,
        count,
        tier,
        tierName: MEDAL_TIERS[tier - 1] ?? null,
        nextStep,
        nextTierName: MEDAL_TIERS[tier] ?? null,
        percent: nextStep === null ? 100 : Math.floor((count / nextStep) * 100),
      },
    ];
  });
}
