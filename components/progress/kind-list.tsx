import Link from "next/link";

import { scoreBand } from "@/lib/daily-history";
import { weakestKind } from "@/lib/question-kinds";

import type { KindStat } from "@/lib/question-kinds";
import type { CSSProperties } from "react";

interface KindListProps {
  stats: readonly KindStat[];
}

/** How the learner does on each kind of question: one line per kind, its share as a bar. */
export function KindList({ stats }: KindListProps) {
  const weakest = weakestKind(stats);
  if (stats.length === 0) {
    return (
      <p className="muted">
        Nộp một bài tập, Reng sẽ cho bạn biết dạng câu nào chắc rồi, dạng nào cần luyện thêm.
      </p>
    );
  }
  return (
    <>
      {weakest && (
        <p className="inline-links">
          Dạng bạn hay sai nhất: <strong>{weakest.label}</strong> ({weakest.percent}% đúng). Ôn lại
          các câu sai trong <Link href="/mistakes">Sổ lỗi</Link>.
        </p>
      )}
      <ul className="kind-list">
        {stats.map((stat) => (
          <li key={stat.kind}>
            <strong>{stat.label}</strong>
            <span
              className="kind-bar"
              data-band={scoreBand(stat.percent)}
              style={{ "--percent": stat.percent } as CSSProperties}
              aria-hidden="true"
            >
              <span />
            </span>
            <span className="kind-percent">{stat.percent}%</span>
            <span className="small muted">
              đúng {stat.correct} trên {stat.answered} câu
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
