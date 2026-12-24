import { BookOpenCheck, ClipboardCheck, Layers, Target } from "lucide-react";

import { MEDAL_TIERS } from "@/lib/achievements";

import type { CSSProperties } from "react";

// One medal of each metal, the way Tiến độ shows them.
const SAMPLES = [
  { icon: ClipboardCheck, name: "Chăm làm bài", percent: 45 },
  { icon: Target, name: "Điểm tuyệt đối", percent: 60 },
  { icon: BookOpenCheck, name: "Ham đọc bài", percent: 80 },
  { icon: Layers, name: "Kho thẻ nhớ", percent: 100 },
] as const;

/** The four metals a learner collects, for the pages that describe Reng. */
export function SampleMedals() {
  return (
    <ul className="medal-shelf sample-medals" aria-label="Bốn bậc huy hiệu">
      {SAMPLES.map((sample, index) => (
        <li key={sample.name} data-tier={index + 1}>
          <span
            className="medal"
            style={{ "--percent": sample.percent } as CSSProperties}
            aria-hidden="true"
          >
            <span>
              <sample.icon size={26} strokeWidth={1.75} />
            </span>
          </span>
          <p>{sample.name}</p>
          <p className="medal-tier">{MEDAL_TIERS[index]}</p>
        </li>
      ))}
    </ul>
  );
}
