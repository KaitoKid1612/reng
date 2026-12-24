import { StudyStamp } from "@/components/ui/study-stamp";
import { scoreBand } from "@/lib/daily-history";
import {
  describeJlptShortfall,
  describeJlptStructureGap,
  estimateJlptScore,
  JLPT_SECTION_LABELS,
  scoreJlptSections,
} from "@/lib/jlpt";
import { formatPercent, toPercent } from "@/lib/grading/grade";
import { describeScoreChange } from "@/lib/practice-progress";

import type { JlptLevel, JlptScoredItem } from "@/lib/jlpt";
import type { CSSProperties, ReactNode } from "react";

interface JlptResultProps {
  level: JlptLevel;
  items: readonly JlptScoredItem[];
  /** One line under the verdict: when the attempt was handed in and how long it took. */
  meta?: ReactNode;
  // The total against the learner's previous mock exam of the same level; null for the first.
  change?: number | null;
  // Where the review below begins its listening questions, each of which plays again.
  listeningHref?: string;
}

// Shown once the results may be seen. It leads like the JLPT score report: the 180-point total
// and the verdict, then the level's scored sections (two at N5/N4, three at N3) and the total,
// each against what passing needs;
// the correct answers per section follow.
export function JlptResult({ level, items, meta, change = null, listeningHref }: JlptResultProps) {
  const scores = scoreJlptSections(items);
  const estimate = estimateJlptScore(level, items);
  const shortfall = estimate && describeJlptShortfall(estimate);
  const structureGap = describeJlptStructureGap(level, {
    vocabulary: 0,
    grammarReading: 0,
    listening: 0,
    ...Object.fromEntries(scores.map((score) => [score.section, score.total])),
  });
  return (
    <section className="section-block jlpt-result" aria-labelledby="jlpt-result-title">
      <h2 id="jlpt-result-title" className="visually-hidden">
        Kết quả JLPT {level}
      </h2>
      {estimate ? (
        <div className="form-card jlpt-report">
          <div className="jlpt-report-total">
            {estimate.isPassing && <StudyStamp />}
            <p className="jlpt-total">
              <strong>{estimate.total}</strong>
              <span>/180 điểm (ước tính)</span>
            </p>
            <p>
              <span
                className={`status-badge ${estimate.isPassing ? "status-correct" : "status-wrong"}`}
              >
                {estimate.isPassing ? `Ước tính: đỗ ${level}` : `Ước tính: chưa đỗ ${level}`}
              </span>
            </p>
            {shortfall && <p className="jlpt-shortfall">{shortfall}</p>}
            {change !== null && (
              <p>
                <span className="result-change" data-direction={Math.sign(change)}>
                  {describeScoreChange(change, "lần trước")}
                </span>
              </p>
            )}
            {meta}
          </div>
          <ul className="jlpt-meters" aria-label={`Điểm theo cách chấm JLPT ${level}`}>
            {estimate.lines.map((line) => (
              <ScoreMeter
                key={line.rule.key}
                label={line.rule.label}
                score={line.score}
                max={line.rule.max}
                needed={line.rule.min}
                neededLabel="điểm sàn"
              />
            ))}
            <ScoreMeter
              label="Tổng điểm"
              score={estimate.total}
              max={180}
              needed={estimate.passMark}
              neededLabel="điểm đỗ"
            />
          </ul>
          <p className="small muted">
            Đỗ {level} cần tổng từ {estimate.passMark}/180 và mỗi phần không dưới điểm sàn.
          </p>
          {structureGap && (
            <p className="small">
              Đề này không theo đúng cấu trúc đề thật ({structureGap}), nên điểm /180 chỉ để tham
              khảo.
            </p>
          )}
        </div>
      ) : (
        <>
          <p className="notice-panel">Đề thiếu phần nên chưa ước tính được điểm /180.</p>
          {meta}
        </>
      )}
      <h3>Câu đúng theo phần</h3>
      <ul className="jlpt-section-list">
        {scores.map((score) => (
          <SectionLine key={score.section} score={score} listeningHref={listeningHref} />
        ))}
      </ul>
    </section>
  );
}

interface SectionLineProps {
  score: ReturnType<typeof scoreJlptSections>[number];
  listeningHref: string | undefined;
}

// A section's share of right answers, drawn like the kinds of question on Tiến độ.
function SectionLine({ score, listeningHref }: SectionLineProps) {
  const percent = score.max ? toPercent(score.earned, score.max) : null;
  return (
    <li>
      <span>
        {JLPT_SECTION_LABELS[score.section]}
        {score.section === "listening" && listeningHref && (
          <>
            {" · "}
            <a href={listeningHref}>Nghe lại từng câu</a>
          </>
        )}
      </span>
      <span
        className="kind-bar"
        data-band={scoreBand(percent)}
        style={{ "--percent": percent ?? 0 } as CSSProperties}
        aria-hidden="true"
      >
        <span />
      </span>
      <span className="jlpt-section-count">
        <strong>
          {score.correct}/{score.total}
        </strong>{" "}
        câu · {percent === null ? "–" : formatPercent(percent)}
      </span>
    </li>
  );
}

interface ScoreMeterProps {
  label: string;
  score: number;
  max: number;
  needed: number;
  neededLabel: string;
}

// A bar of the score out of its maximum with a mark where passing starts, so how far a learner is
// from the line shows at a glance; the numbers say the same for screen readers.
function ScoreMeter({ label, score, max, needed, neededLabel }: ScoreMeterProps) {
  const isMet = score >= needed;
  const toWidth = (value: number) => `${Math.min(100, Math.max(0, (value / max) * 100))}%`;
  return (
    <li className="jlpt-meter" data-met={isMet}>
      <p className="jlpt-meter-label">{label}</p>
      {/* The verdict sits beside the score, so a long section name never pushes it down. */}
      <p className="jlpt-meter-score">
        <span>
          <strong>{score}</strong>/{max}
        </span>
        <span className={`status-badge ${isMet ? "status-correct" : "status-wrong"}`}>
          {isMet ? "✓ Đạt" : "✗ Chưa đạt"}
        </span>
      </p>
      <div className="jlpt-meter-track" aria-hidden="true">
        <span className="jlpt-meter-fill" style={{ width: toWidth(score) }} />
        <span className="jlpt-meter-mark" style={{ left: toWidth(needed) }} />
      </div>
      <p className="small muted">
        Cần từ {needed} ({neededLabel})
      </p>
    </li>
  );
}
