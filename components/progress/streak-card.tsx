import { StudyStamp } from "@/components/ui/study-stamp";

import type { StudyCard, StudyWeekDay } from "@/lib/study-streak";
import type { ReactNode } from "react";

interface StreakCardProps {
  card: StudyCard;
  // The heading level fits the page: a section heading on the home page, a tile on Tiến độ.
  headingLevel?: "h2" | "h3";
  // Today's goal, on the start page: today, then the week.
  goal?: ReactNode;
}

const WEEKDAYS = [
  { short: "T2", name: "Thứ Hai" },
  { short: "T3", name: "Thứ Ba" },
  { short: "T4", name: "Thứ Tư" },
  { short: "T5", name: "Thứ Năm" },
  { short: "T6", name: "Thứ Sáu" },
  { short: "T7", name: "Thứ Bảy" },
  { short: "CN", name: "Chủ nhật" },
] as const;

const DAY_LABELS: Record<StudyWeekDay["state"], string> = {
  studied: "đã học",
  missed: "không học",
  today: "hôm nay, chưa học",
  future: "chưa tới",
};

// What keeps the streak: a submission or a review; reading alone does not.
function describeNextStep({ days, hasStudiedToday, nextMilestone }: StudyCard) {
  if (!hasStudiedToday) {
    return days > 0
      ? "Nộp một bài hoặc ôn một thẻ hôm nay để giữ chuỗi."
      : "Nộp một bài hoặc ôn một thẻ để nhận dấu hôm nay.";
  }
  return nextMilestone
    ? `Hôm nay đã có dấu. Còn ${nextMilestone - days} ngày tới mốc ${nextMilestone} ngày.`
    : "Hôm nay đã có dấu. Bạn đã qua mọi mốc.";
}

/** This week as a stamp card: one red flower for every day studied, today's square still open. */
export function StreakCard({ card, headingLevel: Heading = "h2", goal }: StreakCardProps) {
  return (
    <section
      className="streak-card"
      data-today={card.hasStudiedToday ? "done" : "pending"}
      aria-labelledby="streak-title"
    >
      {goal}
      <Heading id="streak-title" className="streak-days">
        {card.days > 0 ? (
          <>
            <strong>{card.days}</strong> ngày học liên tiếp
          </>
        ) : (
          "Thẻ chuyên cần tuần này"
        )}
      </Heading>
      <ol className="stamp-week">
        {card.week.map(({ day, state }, index) => (
          <li key={day} data-state={state}>
            <span className="stamp-day" aria-hidden="true">
              {WEEKDAYS[index]?.short}
            </span>
            <span className="stamp-square">
              {state === "studied" ? (
                <StudyStamp />
              ) : (
                <span aria-hidden="true">{Number(day.slice(8))}</span>
              )}
            </span>
            <span className="visually-hidden">
              {WEEKDAYS[index]?.name}: {DAY_LABELS[state]}
            </span>
          </li>
        ))}
      </ol>
      <p className="streak-today">{describeNextStep(card)}</p>
    </section>
  );
}
