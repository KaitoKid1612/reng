import Link from "next/link";

import { AnswerText } from "@/components/classroom/answer-text";
import {
  describeAssignmentKind,
  describeDue,
  inSentence,
} from "@/components/classroom/assignment-labels";
import { PassageDetails } from "@/components/classroom/passage-details";
import { FuriganaText } from "@/components/lessons/japanese-text";
import { AcceptAnswerForm } from "@/components/teach/accept-answer-form";
import { OutcomeFilter } from "@/components/ui/outcome-filter";
import {
  ANSWER_OUTCOME_LABELS,
  countOutcomes,
  matchesOutcome,
  numberAnswers,
  outcomeHref,
} from "@/lib/answer-outcome";
import { isTypedQuestion } from "@/lib/answer-variants";
import { answerLang, isHandedInAtDeadline } from "@/lib/assignment";
import { formatPercent } from "@/lib/grading/grade";
import { formatStudyDateTime } from "@/lib/study-days";

import type { AnswerOutcome } from "@/lib/answer-outcome";
import type { getStudentDetail } from "@/lib/server/reports";

const ANSWERS_PER_PAGE = 10;

interface StudentAssignmentAnswersProps {
  row: Awaited<ReturnType<typeof getStudentDetail>>["rows"][number];
  classId: string;
  studentId: string;
  examTotal: number | null | undefined;
  outcome: AnswerOutcome | undefined;
  filterPath: string;
  requestedPage: number;
  // Opened from a link (an assignment, a day, a filter or a page); a plain visit keeps the
  // answers folded so the page starts with the list of assignments.
  isOpen: boolean;
}

// An attempt the morning job handed in at the deadline says so, so the teacher does not read
// a half-finished attempt as the learner's own submission.
export function describeRowScore(percent: number | null, examTotal: number | null | undefined) {
  if (examTotal !== undefined && examTotal !== null) {
    return `, ${examTotal}/180 (ước tính)`;
  }
  return percent !== null ? `, ${formatPercent(percent)}` : "";
}

function describeSubmittedAt(submittedAt: string, isLate: boolean | null, dueAt: string | null) {
  if (isHandedInAtDeadline(submittedAt, dueAt)) {
    return `, Reng tự nộp lúc hết hạn ${formatStudyDateTime(submittedAt)} (học viên chưa bấm Nộp)`;
  }
  return `, nộp lúc ${formatStudyDateTime(submittedAt)}${isLate ? " (muộn)" : ""}`;
}

export function StudentAssignmentAnswers({
  row,
  classId,
  studentId,
  examTotal,
  outcome,
  filterPath,
  requestedPage,
  isOpen,
}: StudentAssignmentAnswersProps) {
  const counts = countOutcomes(row.items);
  const visible = numberAnswers(row.items).filter(({ item }) =>
    matchesOutcome(item.isCorrect, outcome),
  );
  const pageCount = Math.ceil(visible.length / ANSWERS_PER_PAGE);
  const page = Math.min(requestedPage, Math.max(1, pageCount));
  const start = (page - 1) * ANSWERS_PER_PAGE;
  const shown = visible.slice(start, start + ANSWERS_PER_PAGE);
  const canAccept = (item: (typeof row.items)[number]) =>
    !item.isCorrect && Boolean(item.answerText) && isTypedQuestion(item.view);
  const hrefForPage = (target: number) =>
    `${outcomeHref(filterPath, outcome)}&page=${target}#selected-student-assignment`;
  return (
    <details
      key={row.assignment.id}
      id="selected-student-assignment"
      className="collapse-card student-assignment"
      open={isOpen}
    >
      <summary>
        <span>{row.assignment.title}</span>
        <span className="item-meta">
          {row.items.length ? `${counts.wrong} sai / ${counts.all} câu` : "chưa nộp"}
        </span>
      </summary>
      <div className="student-assignment-body" id={`assignment-${row.assignment.id}`}>
        <p className="item-meta">
          {describeAssignmentKind(row.assignment)},{" "}
          {inSentence(describeDue(row.assignment.dueAt, new Date()))}, {row.attemptCount} lượt
          {row.latest?.submittedAt
            ? describeSubmittedAt(row.latest.submittedAt, row.latest.isLate, row.assignment.dueAt)
            : ", chưa nộp"}
          {describeRowScore(row.percent, examTotal)}
        </p>
        <p className="small">
          <Link href={`/teach/assignments/${row.assignment.id}`}>
            Đề sai hoặc khó đọc? Sửa lỗi hiển thị bài này
          </Link>
        </p>
        {row.items.length > 0 && (
          <OutcomeFilter path={filterPath} outcome={outcome} counts={counts} />
        )}
        {outcome && row.items.length > 0 && !visible.length && (
          <p className="muted">
            Không có câu {ANSWER_OUTCOME_LABELS[outcome].toLowerCase()} trong bài này.
          </p>
        )}
        {/* Said once for the page, not under every wrong answer. */}
        {shown.some(({ item }) => canAccept(item)) && (
          <p className="small muted">
            Chấp nhận câu trả lời này: cộng điểm cho mọi bài làm của bài này trả lời giống vậy; bài
            luyện tập sau từ cùng bài học cũng tính đúng.
          </p>
        )}
        {shown.map(({ item, number }) => (
          <div key={item.view.id} className="result-row" data-correct={item.isCorrect}>
            <p className="result-row-meta">
              <span
                className={`status-badge ${item.isCorrect ? "status-correct" : "status-wrong"}`}
              >
                {item.isCorrect ? "Đúng" : "Sai"}
              </span>{" "}
              Câu {number}
              {item.listenCount !== null && ` · nghe ${item.listenCount} lần`}
            </p>
            <PassageDetails passage={item.view.passage} lang={item.view.lang} />
            <p lang={item.view.lang} className="result-row-prompt">
              <FuriganaText text={item.view.prompt} />
            </p>
            <p>
              Trả lời: {/* Red like the learner's own results page, apart from the key below. */}
              <strong
                lang={answerLang(item.view)}
                className={item.isCorrect ? undefined : "answer-wrong"}
              >
                {item.answerText ? <AnswerText text={item.answerText} /> : "(bỏ trống)"}
              </strong>
            </p>
            {!item.isCorrect && (
              <p>
                Đáp án:{" "}
                <strong lang={answerLang(item.view)}>
                  <AnswerText text={item.correctText} />
                </strong>
              </p>
            )}
            {canAccept(item) && (
              <AcceptAnswerForm
                classId={classId}
                studentId={studentId}
                assignmentId={row.assignment.id}
                questionId={item.view.id}
                questionNumber={number}
              />
            )}
          </div>
        ))}
        {pageCount > 1 && (
          <nav className="button-row" aria-label="Trang câu trả lời">
            {page > 1 && <Link href={hrefForPage(page - 1)}>Trang trước</Link>}
            <span className="item-meta">
              Trang {page}/{pageCount}
            </span>
            {page < pageCount && <Link href={hrefForPage(page + 1)}>Trang sau</Link>}
          </nav>
        )}
      </div>
    </details>
  );
}
