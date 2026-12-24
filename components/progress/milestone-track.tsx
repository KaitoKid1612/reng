import { Check } from "lucide-react";

import { STREAK_MILESTONES } from "@/lib/study-streak";

import type { CSSProperties } from "react";

interface MilestoneTrackProps {
  days: number;
}

/** The streak's milestones on one line, filled up to where the learner stands between two. */
export function MilestoneTrack({ days }: MilestoneTrackProps) {
  return (
    <ol className="milestone-track" aria-label="Mốc của chuỗi hiện tại">
      {STREAK_MILESTONES.map((milestone, index) => {
        const previous = STREAK_MILESTONES[index - 1] ?? 0;
        const isReached = days >= milestone;
        const share = Math.max(0, Math.min(1, (days - previous) / (milestone - previous)));
        return (
          <li
            key={milestone}
            data-reached={isReached}
            data-next={!isReached && days >= previous}
            style={{ "--share": share } as CSSProperties}
          >
            <span className="milestone-dot" aria-hidden="true">
              {isReached && <Check size={14} strokeWidth={3} />}
            </span>
            {milestone}
            <span className="visually-hidden"> ngày, {isReached ? "đã đạt" : "chưa đạt"}</span>
          </li>
        );
      })}
    </ol>
  );
}
