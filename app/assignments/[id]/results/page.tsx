import { cache } from "react";
import Link from "next/link";

import { describeAssignmentKind } from "@/components/classroom/assignment-labels";
import { JlptResult } from "@/components/classroom/jlpt-result";
import { QuestionCredits } from "@/components/classroom/question-credits";
import { ResultNext } from "@/components/classroom/result-next";
import { ResultReviewList } from "@/components/classroom/result-review-list";
import { replayAudioOf, resultRowId } from "@/components/classroom/result-row";
import { buttonVariants } from "@/components/ui/button";
import { OutcomeFilter } from "@/components/ui/outcome-filter";
import { ScoreRing } from "@/components/ui/score-ring";
import { StudyStamp } from "@/components/ui/study-stamp";
import {
  countOutcomes,
  matchesOutcome,
  numberAnswers,
  parseAnswerOutcome,
} from "@/lib/answer-outcome";
import { getDeadlineState, isHandedInAtDeadline } from "@/lib/assignment";
import { toPercent } from "@/lib/grading/grade";
import { describeAttemptTime, isHandedInAtTimeLimit } from "@/lib/jlpt";
import { describeScoreChange, summarizePracticeResult } from "@/lib/practice-progress";
import { getCurrentAccount, requireStudent } from "@/lib/server/account";
import { getStudentResults } from "@/lib/server/assignments";
import { findJlptChange } from "@/lib/server/jlpt-history";
import { findClassGrammarLinks } from "@/lib/server/class-grammar";
import { findDailyRunDate } from "@/lib/server/daily-history";
import { loadOrNotFound } from "@/lib/server/pages";
import { formatStudyDateTime } from "@/lib/study-days";

import type { Metadata } from "next";

// Request-scoped, so the tab title and the page share one read.
const loadResults = cache((userId: string, id: string) =>
  getStudentResults(userId, id, new Date()),
);

export async function generateMetadata({ params }: ResultsPageProps): Promise<Metadata> {
  const { id } = await params;
  const account = await getCurrentAccount();
  if (account) {
    try {
      return { title: `Kết quả: ${(await loadResults(account.id, id)).assignment.title}` };
    } catch {
      // Not a member, or no such assignment: the generic title reveals nothing.
    }
  }
  return { title: "Kết quả bài tập" };
}

interface ResultsPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ outcome?: string }>;
}

export default async function ResultsPage({ params, searchParams }: ResultsPageProps) {
  const { id } = await params;
  const outcome = parseAnswerOutcome((await searchParams).outcome);
  const account = await requireStudent(`/assignments/${id}/results`);
  const [view, dailyDate] = await Promise.all([
    loadOrNotFound(loadResults(account.id, id)),
    findDailyRunDate(id),
  ]);
  const { assignment, attempt } = view;
  const visibleItems = numberAnswers(view.items).filter(({ item }) =>
    matchesOutcome(item.isCorrect, outcome),
  );
  const firstListening = visibleItems.find(({ item }) => replayAudioOf(item));
  const outcomes = countOutcomes(view.items);
  const now = new Date();
  // Questions tagged with a grammar point link to the class lesson that explains it.
  const grammarLinks = view.items.some((item) => item.grammarRefs.length)
    ? await findClassGrammarLinks(account.id, assignment.classId, now)
    : undefined;
  // A closed or past-due assignment would only answer a retry with its blocker message.
  const isAccepting =
    assignment.status === "published" &&
    getDeadlineState(assignment.dueAt, assignment.allowLate, now) !== "past_due";
  const canRetry =
    isAccepting && !view.hasOpenAttempt && view.attemptsUsed < assignment.maxAttempts;
  const { exam } = assignment;
  // Reng hands an attempt in when its deadline passes, or when a mock exam's time runs out.
  const handedInAtDeadline =
    isHandedInAtDeadline(attempt?.submittedAt ?? null, assignment.dueAt) ||
    (exam !== null &&
      attempt !== null &&
      isHandedInAtTimeLimit(attempt.submittedAt, attempt.startedAt, exam.timeLimitMinutes));
  // A set Reng handed in, or one left open for hours, says nothing about the learner's pace.
  const took =
    attempt && !handedInAtDeadline
      ? describeAttemptTime(attempt.startedAt, attempt.submittedAt)
      : null;
  const handInEnd = exam ? "hết giờ" : "hết hạn";
  const summary =
    attempt && attempt.score !== null && attempt.maxScore
      ? summarizePracticeResult(
          {
            attemptNo: attempt.attemptNo,
            score: attempt.score,
            maxScore: attempt.maxScore,
            passed: attempt.passed === true,
          },
          assignment.passScore,
          view.previousAttempt,
        )
      : null;
  // A mock exam is compared with the learner's previous mock exam of the same level.
  const examChange =
    exam && view.isFeedbackAvailable ? await findJlptChange(account.id, assignment.id, now) : null;
  const isContinuing = isAccepting && view.hasOpenAttempt;
  const offersMistakes = outcomes.wrong > 0 && outcome !== "wrong";
  // One main button: the attempt under way, else the mistakes to look at, else another go.
  const actions = (
    <div className="button-row">
      {isContinuing && (
        <Link href={`/assignments/${assignment.id}`} className={buttonVariants()}>
          Làm tiếp lượt đang làm
        </Link>
      )}
      {offersMistakes && (
        <Link
          href={`/assignments/${assignment.id}/results?outcome=wrong#answer-review`}
          className={buttonVariants({ variant: isContinuing ? "outline" : "default" })}
        >
          Xem {outcomes.wrong} câu sai
        </Link>
      )}
      {canRetry && (
        <Link
          href={`/assignments/${assignment.id}`}
          className={buttonVariants({
            variant: offersMistakes || outcomes.wrong === 0 ? "outline" : "default",
          })}
        >
          Làm lại
        </Link>
      )}
      {outcomes.wrong > 0 && (
        <Link href="/mistakes" className={buttonVariants({ variant: "outline" })}>
          Mở sổ lỗi
        </Link>
      )}
      {dailyDate && (
        <Link
          href={`/classes/${assignment.classId}/daily-practice?day=${dailyDate}#daily-day`}
          className={buttonVariants({ variant: "outline" })}
        >
          Xem điểm các ngày
        </Link>
      )}
    </div>
  );
  const next = attempt && (
    <ResultNext
      assignmentId={assignment.id}
      isLead={!isContinuing && !canRetry && outcomes.wrong === 0}
    />
  );
  return (
    <div className="results-page">
      <div className="page-heading">
        <div>
          <h1>Kết quả: {assignment.title}</h1>
          <p>
            <Link href={`/classes/${assignment.classId}`}>{view.className}</Link>,{" "}
            {describeAssignmentKind(assignment)}
          </p>
        </div>
      </div>
      {!attempt && (
        <p>
          Bạn chưa nộp lượt nào. <Link href={`/assignments/${assignment.id}`}>Làm bài</Link>
        </p>
      )}
      {attempt && !view.isFeedbackAvailable && (
        <div className="form-card" role="status">
          <h2>Đã nộp bài</h2>
          <p>
            {handedInAtDeadline
              ? `Bạn chưa bấm Nộp bài nên Reng tự nộp lúc ${handInEnd}, `
              : "Reng đã nhận bài lúc "}
            {formatStudyDateTime(attempt.submittedAt ?? attempt.savedAt)}
            {attempt.isLate && assignment.mode === "test" ? " (nộp muộn)" : ""}
            {handedInAtDeadline ? `, với các câu đã lưu trước khi ${handInEnd}` : ""}.
          </p>
          <p>
            Điểm và đáp án sẽ công bố sau{" "}
            {assignment.dueAt ? formatStudyDateTime(assignment.dueAt) : "hạn nộp"}.
          </p>
        </div>
      )}
      {attempt && view.isFeedbackAvailable && attempt.score !== null && attempt.maxScore && (
        <>
          <div className="result-top" data-exam={exam ? "" : undefined}>
            <div>
              {/* A mock exam leads with what the real test reports: the 180-point estimate against
              the pass mark and section minimums. Its plain percentage would be a second score
              saying less, so the hand-in line goes under the verdict instead. */}
              {exam ? (
                <JlptResult
                  level={exam.level}
                  items={view.items}
                  change={examChange}
                  listeningHref={
                    firstListening ? `#${resultRowId(firstListening.number)}` : undefined
                  }
                  meta={
                    <p className="small muted">
                      {handedInAtDeadline ? `Reng tự nộp lúc ${handInEnd}` : "Nộp lúc"}{" "}
                      {formatStudyDateTime(attempt.submittedAt ?? attempt.savedAt)}
                      {handedInAtDeadline ? " với các câu đã lưu" : ""}
                      {took ? ` · làm trong ${took}` : ""} · đúng{" "}
                      {view.items.filter((item) => item.isCorrect).length}/{view.items.length} câu.
                    </p>
                  }
                />
              ) : (
                <div className="form-card result-summary" data-tone={summary?.tone}>
                  <ScoreRing
                    percent={toPercent(attempt.score, attempt.maxScore)}
                    label={`${attempt.score} trên ${attempt.maxScore} điểm`}
                  />
                  <div>
                    {/* The headline says what the score means for this learner: praise, or how far
                    the pass mark still is; the percentage is already in the ring. */}
                    <p className="result-headline">{summary?.headline}</p>
                    <p className="result-points">
                      <strong>
                        {attempt.score}/{attempt.maxScore}
                      </strong>{" "}
                      điểm
                      {/* Named only while the stored verdict agrees with today's pass score: a teacher
                      may have changed it after this attempt was graded. */}
                      {assignment.passScore > 0 &&
                      summary &&
                      attempt.passed === attempt.score >= summary.passPoints
                        ? ` · ${attempt.passed ? "đạt" : "cần"} từ ${summary.passPoints} điểm (${assignment.passScore}%)`
                        : ""}
                    </p>
                    {summary?.change !== null &&
                      summary?.change !== undefined &&
                      view.previousAttempt && (
                        <p>
                          <span
                            className="result-change"
                            data-direction={Math.sign(summary.change)}
                          >
                            {describeScoreChange(
                              summary.change,
                              `lượt ${view.previousAttempt.attemptNo}`,
                            )}
                          </span>
                        </p>
                      )}
                    <p className="small muted">
                      Lượt {attempt.attemptNo},{" "}
                      {handedInAtDeadline ? `Reng tự nộp lúc ${handInEnd}` : "nộp lúc"}{" "}
                      {formatStudyDateTime(attempt.submittedAt ?? attempt.savedAt)}
                      {attempt.isLate && assignment.mode === "test" ? " (nộp muộn)" : ""}
                      {handedInAtDeadline ? " với các câu đã lưu, vì bạn chưa bấm Nộp bài" : ""}
                      {took
                        ? `. Làm trong ${took}${view.studyMinutes ? ` (đề thật khoảng ${view.studyMinutes} phút)` : ""}`
                        : ""}
                      .
                    </p>
                    {!attempt.passed && canRetry && (
                      <p className="small">
                        Xem lại các câu sai bên dưới rồi bấm <strong>Làm lại</strong>: lượt mới tính
                        điểm mới.
                      </p>
                    )}
                    {view.correctedQuestionCount > 0 && (
                      <p className="result-corrected">
                        Bạn đã sửa đúng {view.correctedQuestionCount} câu từng sai ở lượt trước.
                      </p>
                    )}
                  </div>
                  {attempt.passed && <StudyStamp />}
                </div>
              )}
              {/* The next step sits above a long answer list, not after it. */}
              {actions}
            </div>
            {next}
          </div>
          <section className="section-block" aria-labelledby="answer-review">
            <h2 id="answer-review">Xem lại từng câu</h2>
            <OutcomeFilter
              path={`/assignments/${assignment.id}/results`}
              outcome={outcome}
              counts={outcomes}
            />
            {outcome && (
              <p role="status" className="small muted">
                Hiển thị {visibleItems.length} / {view.items.length} câu.
              </p>
            )}
            <ResultReviewList items={visibleItems} grammarLinks={grammarLinks} />
            <QuestionCredits credits={view.items.map((item) => item.view.credit)} />
          </section>
        </>
      )}
      {!(attempt && view.isFeedbackAvailable && attempt.score !== null && attempt.maxScore) && (
        <>
          {actions}
          {next}
        </>
      )}
    </div>
  );
}
