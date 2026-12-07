import { estimateJlptScore, scoreJlptSections } from "@/lib/jlpt";

import type { JlptEstimate, JlptLevel, JlptScoredItem, JlptSectionScore } from "@/lib/jlpt";

export interface JlptExamResult {
  assignmentId: string;
  title: string;
  level: JlptLevel;
  submittedAt: string;
  items: readonly JlptScoredItem[];
}

export interface JlptHistoryEntry {
  assignmentId: string;
  title: string;
  level: JlptLevel;
  submittedAt: string;
  sections: JlptSectionScore[];
  estimate: JlptEstimate | null;
  // Against the previous estimated exam of the same level; null for the first one.
  change: number | null;
}

/**
 * A learner's mock exams scored like each exam's result page (latest attempt, sections, the
 * 180-point estimate), newest first. Each total is compared with the exam taken before it at the
 * same level, so a learner preparing for N4 after N5 does not read the level change as progress.
 */
export function summarizeJlptHistory(results: readonly JlptExamResult[]): JlptHistoryEntry[] {
  const oldestFirst = [...results].sort(
    (first, second) => Date.parse(first.submittedAt) - Date.parse(second.submittedAt),
  );
  const lastTotal = new Map<JlptLevel, number>();
  const entries = oldestFirst.map((result): JlptHistoryEntry => {
    const sections = scoreJlptSections(result.items);
    const estimate = estimateJlptScore(result.level, result.items);
    const previous = lastTotal.get(result.level);
    if (estimate) {
      lastTotal.set(result.level, estimate.total);
    }
    return {
      assignmentId: result.assignmentId,
      title: result.title,
      level: result.level,
      submittedAt: result.submittedAt,
      sections,
      estimate,
      change: estimate && previous !== undefined ? estimate.total - previous : null,
    };
  });
  return entries.reverse();
}

const COUNT_WORDS: Record<number, string> = { 2: "hai", 3: "ba" };

// The reason a mock exam falls short, in the order the JLPT applies its rules, short enough for a
// table cell. Without an estimate, the sections the exam has say which part is missing.
export function describeJlptOutcome(
  estimate: JlptEstimate | null,
  sections: readonly Pick<JlptSectionScore, "section">[] = [],
) {
  if (!estimate) {
    const has = (section: JlptSectionScore["section"]) =>
      sections.some((score) => score.section === section);
    if (sections.length && !has("listening")) {
      return "Chưa ước tính /180: đề không có phần nghe";
    }
    if (sections.length && !has("vocabulary") && !has("grammarReading")) {
      return "Chưa ước tính /180: đề không có phần chữ và đọc";
    }
    return "Chưa ước tính được /180: đề thiếu phần";
  }
  if (estimate.isPassing) {
    return "Ước tính đỗ";
  }
  const missed = estimate.lines.filter((line) => !line.isMet);
  let minimums: string | null = null;
  if (missed.length === 1) {
    minimums = `${missed[0].rule.phrase} dưới điểm sàn`;
  } else if (missed.length > 1) {
    minimums = `${COUNT_WORDS[missed.length] ?? missed.length} phần dưới điểm sàn`;
  }
  const reasons = [
    minimums,
    estimate.total < estimate.passMark && `tổng dưới ${estimate.passMark}`,
  ].filter(Boolean);
  return `Chưa đỗ: ${reasons.join(", ")}`;
}
