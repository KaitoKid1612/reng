"use client";

import Link from "next/link";

import { useHomeAgenda } from "@/components/classroom/home-agenda";
import { DailyGoal } from "@/components/progress/daily-goal";
import { buttonVariants } from "@/components/ui/button";

import type { TodayRow } from "@/lib/learner-today";

interface ResultNextProps {
  assignmentId: string;
  // True when the result itself leaves nothing to do, so the next task is the page's main button.
  isLead: boolean;
}

interface NextTaskProps {
  row: TodayRow | undefined;
  isLead: boolean;
}

function NextTask({ row, isLead }: NextTaskProps) {
  const buttonClass = buttonVariants({ variant: isLead ? "default" : "outline" });
  if (!row) {
    return (
      <div className="result-next-task">
        <p className="today-kind">Việc tiếp theo</p>
        <p className="result-next-title">Hết việc hôm nay rồi, nghỉ tay hoặc chơi một ván nhé.</p>
        <Link href="/" className={buttonClass}>
          Về trang chủ
        </Link>
      </div>
    );
  }
  return (
    <div className="result-next-task">
      <p className="today-kind">Việc tiếp theo: {row.kind.toLowerCase()}</p>
      <p className="result-next-title">{row.title}</p>
      {row.isExternal && row.actionHref ? (
        <a href={row.actionHref} target="_blank" rel="noopener noreferrer" className={buttonClass}>
          {row.action}
        </a>
      ) : (
        <Link href={row.actionHref ?? row.href} className={buttonClass}>
          {row.action}
        </Link>
      )}
    </div>
  );
}

/**
 * Beside a result: how far today's goal has come and the next task of the day, so one finished set
 * leads to the next. The browser reads it, so it never holds up the score.
 */
export function ResultNext({ assignmentId, isLead }: ResultNextProps) {
  const { home } = useHomeAgenda();
  if (home === undefined) {
    return <div className="result-next" data-loading aria-hidden="true" />;
  }
  if (home.answeredToday === undefined) {
    return null;
  }
  const next = home.agenda?.rows.find(
    (row) => row.isAction && row.key !== `assignment-${assignmentId}`,
  );
  return (
    <aside className="result-next" aria-label="Hôm nay của bạn">
      <DailyGoal answeredToday={home.answeredToday} isAdjustable={false} />
      <NextTask row={next} isLead={isLead} />
    </aside>
  );
}
