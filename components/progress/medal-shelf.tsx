import { BookOpenCheck, ClipboardCheck, Layers, PencilLine, Target, Timer } from "lucide-react";

import type { Achievement, AchievementId } from "@/lib/achievements";
import type { LucideIcon } from "lucide-react";
import type { CSSProperties } from "react";

const MEDAL_ICONS: Record<AchievementId, LucideIcon> = {
  sets: ClipboardCheck,
  perfect: Target,
  mistakes: PencilLine,
  cards: Layers,
  lessons: BookOpenCheck,
  exams: Timer,
};

interface MedalShelfProps {
  achievements: readonly Achievement[];
}

function describeNext({ count, nextStep, nextTierName }: Achievement) {
  return nextStep === null
    ? "Bậc cao nhất rồi!"
    : `Thêm ${nextStep - count} để lên ${nextTierName ?? ""}`;
}

/** The learner's medals: the ring around each fills up on the way to the next metal. */
export function MedalShelf({ achievements }: MedalShelfProps) {
  const earned = achievements.reduce((total, item) => total + item.tier, 0);
  return (
    <section className="section-block" aria-labelledby="medals-title">
      <h2 id="medals-title">
        Huy hiệu
        {earned > 0 && <span className="muted medal-count"> · đã có {earned}</span>}
      </h2>
      <ul className="medal-shelf">
        {achievements.map((item) => {
          const Icon = MEDAL_ICONS[item.id];
          return (
            <li key={item.id} data-tier={item.tier}>
              <span
                className="medal"
                style={{ "--percent": item.percent } as CSSProperties}
                aria-hidden="true"
              >
                <span>
                  <Icon size={26} strokeWidth={1.75} />
                </span>
              </span>
              <h3>{item.name}</h3>
              <p className="medal-tier">{item.tierName ?? "Chưa có"}</p>
              <p>
                {item.count} {item.unit}
              </p>
              <p className="small muted">{describeNext(item)}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
