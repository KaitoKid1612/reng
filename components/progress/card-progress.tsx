import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

interface CardProgressProps {
  vocab: { total: number; due: number };
  mistakes: { open: number; resolved: number };
}

interface ShareRowProps {
  title: string;
  detail: string;
  percent: number;
}

function ShareRow({ title, detail, percent }: ShareRowProps) {
  return (
    <li>
      <p>
        <strong>{title}</strong>
        <span className="muted">{detail}</span>
      </p>
      <span className="score-meter" aria-hidden="true">
        <span style={{ width: `${percent}%` }} />
      </span>
    </li>
  );
}

/** What the review schedule holds: cards waiting for their day and mistakes already learned. */
export function CardProgress({ vocab, mistakes }: CardProgressProps) {
  const mistakeTotal = mistakes.open + mistakes.resolved;
  const hasDue = vocab.due + mistakes.open > 0;
  return (
    <section className="section-block" aria-labelledby="card-progress">
      <h2 id="card-progress">Thẻ ôn tập</h2>
      {vocab.total + mistakeTotal === 0 ? (
        <p className="muted">
          Chưa có thẻ nào. Lật flashcard ở một bài học rồi chấm mức nhớ, Reng sẽ nhắc bạn ôn đúng
          ngày.
        </p>
      ) : (
        <div className="chart-panel">
          <ul className="share-rows">
            {vocab.total > 0 && (
              <ShareRow
                title={`${vocab.total} thẻ từ vựng và kanji`}
                detail={vocab.due > 0 ? `${vocab.due} thẻ đến hạn` : "chưa có thẻ nào đến hạn"}
                percent={((vocab.total - vocab.due) / vocab.total) * 100}
              />
            )}
            {mistakeTotal > 0 && (
              <ShareRow
                title={`${mistakeTotal} câu trong sổ lỗi`}
                detail={`đã thuộc ${mistakes.resolved} câu`}
                percent={(mistakes.resolved / mistakeTotal) * 100}
              />
            )}
          </ul>
          <Link
            href="/review"
            className={buttonVariants({ variant: hasDue ? "default" : "outline" })}
          >
            Ôn tập ngay
          </Link>
        </div>
      )}
    </section>
  );
}
