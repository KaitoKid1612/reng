import {
  estimateJlptScore,
  JLPT_LANGUAGE_MAX,
  JLPT_LANGUAGE_MIN,
  JLPT_LISTENING_MAX,
  JLPT_LISTENING_MIN,
  JLPT_SECTION_LABELS,
  scoreJlptSections,
} from "@/lib/jlpt";
import { formatPercent, toPercent } from "@/lib/grading/grade";

import type { JlptLevel, JlptScoredItem } from "@/lib/jlpt";

interface JlptResultProps {
  level: JlptLevel;
  items: readonly JlptScoredItem[];
}

// Shown once the results may be seen: each section, then the exam's two scored parts on the
// 180-point scale as an estimate.
export function JlptResult({ level, items }: JlptResultProps) {
  const scores = scoreJlptSections(items);
  const estimate = estimateJlptScore(level, scores);
  return (
    <section className="section-block" aria-labelledby="jlpt-result-title">
      <h2 id="jlpt-result-title">Kết quả theo phần thi JLPT {level}</h2>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Phần</th>
              <th scope="col" className="numeric">
                Câu đúng
              </th>
              <th scope="col" className="numeric">
                Tỉ lệ
              </th>
            </tr>
          </thead>
          <tbody>
            {scores.map((score) => (
              <tr key={score.section}>
                <th scope="row">{JLPT_SECTION_LABELS[score.section]}</th>
                <td className="numeric" data-label="Câu đúng">
                  {score.correct}/{score.total}
                </td>
                <td className="numeric" data-label="Tỉ lệ">
                  {score.max ? formatPercent(toPercent(score.earned, score.max)) : "–"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {estimate ? (
        <div className="form-card">
          <p className="result-score">
            {estimate.total}
            <span> / 180 điểm (ước tính)</span>
          </p>
          <p>
            {estimate.isPassing ? (
              <span className="status-badge status-correct">Ước tính: đỗ</span>
            ) : (
              <span className="status-badge status-wrong">Ước tính: chưa đỗ</span>
            )}
          </p>
          {/* Laid out like the JLPT score report: two scored sections, each with its minimum,
              then the total against the level's pass mark. All three must be met. */}
          <div className="table-scroll">
            <table className="data-table jlpt-score-report">
              <caption className="visually-hidden">Điểm theo cách chấm JLPT {level}</caption>
              <thead>
                <tr>
                  <th scope="col">Phần tính điểm</th>
                  <th scope="col" className="numeric">
                    Điểm
                  </th>
                  <th scope="col" className="numeric">
                    Cần đạt
                  </th>
                  <th scope="col">Kết quả</th>
                </tr>
              </thead>
              <tbody>
                <ScoreRow
                  label="Kiến thức ngôn ngữ (chữ, từ vựng, ngữ pháp) – đọc hiểu"
                  score={estimate.language}
                  max={JLPT_LANGUAGE_MAX}
                  needed={JLPT_LANGUAGE_MIN}
                />
                <ScoreRow
                  label="Nghe hiểu"
                  score={estimate.listening}
                  max={JLPT_LISTENING_MAX}
                  needed={JLPT_LISTENING_MIN}
                />
                <ScoreRow
                  label="Tổng điểm"
                  score={estimate.total}
                  max={180}
                  needed={estimate.passMark}
                />
              </tbody>
            </table>
          </div>
          <p className="small muted">
            Đỗ {level} cần cả ba: tổng từ {estimate.passMark}/180 và mỗi phần không dưới điểm sàn.
          </p>
        </div>
      ) : (
        <p className="notice-panel">Đề thiếu phần nên chưa ước tính được điểm /180.</p>
      )}
    </section>
  );
}

interface ScoreRowProps {
  label: string;
  score: number;
  max: number;
  needed: number;
}

function ScoreRow({ label, score, max, needed }: ScoreRowProps) {
  const isMet = score >= needed;
  return (
    <tr>
      <th scope="row">{label}</th>
      <td className="numeric" data-label="Điểm">
        {score}/{max}
      </td>
      <td className="numeric" data-label="Cần đạt">
        {needed}
      </td>
      <td data-label="Kết quả">
        <span className={`status-badge ${isMet ? "status-correct" : "status-wrong"}`}>
          {isMet ? "✓ Đạt" : "✗ Chưa đạt"}
        </span>
      </td>
    </tr>
  );
}
