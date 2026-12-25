import { cache } from "react";
import Link from "next/link";
import { BookOpen, CalendarClock, Eye, ListChecks, Repeat } from "lucide-react";

import { describeAssignmentKind, describeDue } from "@/components/classroom/assignment-labels";
import { AttemptRunnerLoader } from "@/components/classroom/attempt-runner-loader";
import { ExamPausedPanel } from "@/components/classroom/exam-paused-panel";
import { StartAttemptButton } from "@/components/classroom/start-attempt-button";
import { ReopenExamForm } from "@/components/exams/open-exam-form";
import { buttonVariants } from "@/components/ui/button";
import { LinkPending } from "@/components/ui/link-pending";
import { ScoreRing } from "@/components/ui/score-ring";
import { countBlankAnswers, getDeadlineState, isFeedbackAvailable } from "@/lib/assignment";
import { summarizePausedExam } from "@/lib/exam-pause";
import { toPercent } from "@/lib/grading/grade";
import { grammarRefs } from "@/lib/grammar-links";
import {
  countSectionsOf,
  describeJlptStructureGap,
  examHandInAt,
  JLPT_SECTION_SHORT_LABELS,
  planExamPacing,
  planStudyPacing,
} from "@/lib/jlpt";
import { getCurrentAccount, requireStudent } from "@/lib/server/account";
import { getStudentAssignment } from "@/lib/server/assignments";
import { findClassGrammarLinks, hasClassGrammar } from "@/lib/server/class-grammar";
import { loadOrNotFound } from "@/lib/server/pages";
import { formatStudyDateTime } from "@/lib/study-days";

import type { StudentAssignmentView } from "@/lib/server/assignments";
import type { Metadata } from "next";

// Request-scoped, so the tab title and the page share one read.
const loadView = cache((userId: string, id: string) => getStudentAssignment(userId, id));

// The tab names the assignment, so several open tabs (or Meet's tab picker) tell them apart.
export async function generateMetadata({ params }: AssignmentPageProps): Promise<Metadata> {
  const { id } = await params;
  const account = await getCurrentAccount();
  if (account) {
    try {
      return { title: (await loadView(account.id, id)).assignment.title };
    } catch {
      // Not a member, or no such assignment: the generic title reveals nothing.
    }
  }
  return { title: "Làm bài" };
}

interface AssignmentPageProps {
  params: Promise<{ id: string }>;
}

function describeBlocker(view: StudentAssignmentView, now: Date) {
  const { assignment } = view;
  if (assignment.status === "closed" || !view.isClassActive) {
    return "Bài này đã đóng, không bắt đầu lượt mới được.";
  }
  // A mock exam opens when it is given; its source lesson may stay closed to keep the test unseen.
  if (!assignment.exam && Date.parse(view.availableAt) > now.getTime()) {
    return `Bài sẽ mở lúc ${formatStudyDateTime(view.availableAt)}.`;
  }
  if (getDeadlineState(assignment.dueAt, assignment.allowLate, now) === "past_due") {
    return "Đã quá hạn và bài không cho nộp muộn.";
  }
  if (view.attempts.length >= assignment.maxAttempts) {
    // A mock exam has one attempt; a retake is a new exam the class owner opens.
    return assignment.exam ? "Bạn đã nộp đề này." : "Bạn đã dùng hết số lượt làm bài.";
  }
  return null;
}

function describeFeedback(view: StudentAssignmentView) {
  if (view.assignment.feedbackPolicy === "after_submit") {
    return "Xem điểm và giải thích ngay sau khi nộp.";
  }
  const { dueAt } = view.assignment;
  return dueAt
    ? `Điểm và đáp án công bố sau hạn nộp, lúc ${formatStudyDateTime(dueAt)}.`
    : "Điểm và đáp án công bố sau hạn nộp.";
}

export default async function AssignmentPage({ params }: AssignmentPageProps) {
  const { id } = await params;
  const account = await requireStudent(`/assignments/${id}`);
  const view = await loadOrNotFound(loadView(account.id, id));
  const now = new Date();
  const { assignment, openAttempt } = view;
  const blocker = describeBlocker(view, now);
  const lastSubmitted = view.attempts
    .filter((attempt) => attempt.status === "submitted")
    .reduce<(typeof view.attempts)[number] | null>(
      (latest, attempt) => (latest && latest.attemptNo > attempt.attemptNo ? latest : attempt),
      null,
    );
  const hasSubmitted = lastSubmitted !== null;
  const isLate = getDeadlineState(assignment.dueAt, assignment.allowLate, now) === "late";
  const { exam } = assignment;
  // The score of the last attempt, once it may be seen. A mock exam reports on the 180-point scale
  // of its results page instead.
  const lastScore =
    !exam &&
    lastSubmitted &&
    isFeedbackAvailable(assignment, lastSubmitted.submittedAt, now) &&
    lastSubmitted.score !== null &&
    lastSubmitted.maxScore
      ? {
          attemptNo: lastSubmitted.attemptNo,
          score: lastSubmitted.score,
          maxScore: lastSubmitted.maxScore,
          passed: lastSubmitted.passed === true,
        }
      : null;
  // A learner starting close to the deadline gets only the time left until it.
  const minutesToDue = assignment.dueAt
    ? Math.floor((Date.parse(assignment.dueAt) - now.getTime()) / 60_000)
    : null;
  const isShortened =
    exam !== null && minutesToDue !== null && minutesToDue < exam.timeLimitMinutes;
  // Outside a timed mock exam, a learner who forgets a pattern can look it up in the class's
  // lessons; checked practice answers also link the point they test.
  const hasGrammarLessons = !exam && (await hasClassGrammar(account.id, assignment.classId, now));
  const grammarLinks =
    hasGrammarLessons &&
    openAttempt?.items.some((item) => item.answerKey && grammarRefs(item.answerKey.tags).length)
      ? await findClassGrammarLinks(account.id, assignment.classId, now)
      : undefined;
  // Practice in a JLPT-format class, in test order: a study clock against the real test's time.
  const studyPacing =
    openAttempt?.studyLevel && openAttempt.sections
      ? planStudyPacing(openAttempt.studyLevel, openAttempt.sections, openAttempt.startedAt)
      : [];
  // The timed parts of a mock exam, as the attempt will run them, for the notice before it starts.
  const examParts =
    exam && view.examSections
      ? planExamPacing(exam.level, exam.timeLimitMinutes, view.examSections, now.toISOString())
      : [];
  // Parts a start this close to the deadline would cut: each runs after the ones before it.
  const missedParts: string[] = [];
  if (isShortened && minutesToDue !== null) {
    let startsAt = 0;
    for (const part of examParts) {
      if (startsAt + part.minutes > minutesToDue) {
        missedParts.push(
          `phần ${JLPT_SECTION_SHORT_LABELS[part.section]} (từ phút ${startsAt} tới ${startsAt + part.minutes})`,
        );
      }
      startsAt += part.minutes;
    }
  }
  // An exam that is not one whole real test says so before it starts.
  const structureGap =
    exam && view.examSections
      ? describeJlptStructureGap(exam.level, countSectionsOf(view.examSections))
      : null;
  // An exam whose clock the learner stopped shows where it stands, with no questions.
  const pausedExam =
    exam && openAttempt?.pausedAt
      ? {
          pausedAt: openAttempt.pausedAt,
          summary: summarizePausedExam({
            pacing: planExamPacing(
              exam.level,
              exam.timeLimitMinutes,
              openAttempt.sections ?? [],
              openAttempt.startedAt,
            ),
            startedAt: openAttempt.startedAt,
            pausedAt: openAttempt.pausedAt,
            finishedAt: openAttempt.draft.finishedSections,
            limitMinutes: exam.timeLimitMinutes,
            questionCount: openAttempt.items.length,
            answeredCount:
              openAttempt.items.length -
              countBlankAnswers(
                openAttempt.items.map((item) => item.view),
                openAttempt.draft,
              ),
          }),
        }
      : null;
  let startLabel = hasSubmitted ? "Làm lại" : "Bắt đầu làm bài";
  if (exam) {
    startLabel = "Bắt đầu thi";
  }
  return (
    <div className="assignment-page" data-attempt={openAttempt ? "open" : undefined}>
      <div className="page-heading">
        <div>
          <h1>{assignment.title}</h1>
          <p>
            <Link href={`/classes/${assignment.classId}`}>{view.className}</Link> ·{" "}
            {view.lessonTitle}
          </p>
        </div>
      </div>
      <ul className="item-meta assignment-facts">
        <li>
          <ListChecks size={18} aria-hidden="true" />
          <span>
            {describeAssignmentKind(assignment)}: {view.questionCount} câu, {view.totalPoints} điểm
            {exam ? "" : `, đạt từ ${assignment.passScore}%`}
          </span>
        </li>
        {/* During a timed exam its clock says all that matters. In any open attempt the count of
            attempts and when scores show were read before starting; repeating them only pushes the
            first question down, most of all on a phone. */}
        {!(exam && openAttempt) && (
          <li>
            <CalendarClock size={18} aria-hidden="true" />
            <span>{describeDue(assignment.dueAt, now)}</span>
          </li>
        )}
        {!openAttempt && (
          <>
            <li>
              <Repeat size={18} aria-hidden="true" />
              <span>
                Lượt làm: {view.attempts.length} / {assignment.maxAttempts}
              </span>
            </li>
            <li>
              <Eye size={18} aria-hidden="true" />
              <span>{describeFeedback(view)}</span>
            </li>
          </>
        )}
        {hasGrammarLessons && (
          <li>
            <BookOpen size={18} aria-hidden="true" />
            <Link
              href={`/grammar?class=${assignment.classId}`}
              target="_blank"
              rel="noopener"
              title="Mở tab mới, bài đang làm vẫn được lưu"
            >
              Tra ngữ pháp của lớp
            </Link>
          </li>
        )}
      </ul>
      {isLate && assignment.mode === "test" && (openAttempt || !blocker) && (
        <p className="notice-panel">Đã quá hạn. Bài vẫn nhận nộp nhưng sẽ ghi là nộp muộn.</p>
      )}
      {pausedExam && openAttempt && (
        <ExamPausedPanel
          submissionId={openAttempt.submissionId}
          pausedAt={pausedExam.pausedAt}
          summary={pausedExam.summary}
          closesAt={assignment.dueAt && !assignment.allowLate ? assignment.dueAt : null}
        />
      )}
      {!pausedExam && openAttempt ? (
        <AttemptRunnerLoader
          key={`${openAttempt.submissionId}:${openAttempt.revision}`}
          userId={account.id}
          assignmentId={assignment.id}
          submissionId={openAttempt.submissionId}
          mode={assignment.mode}
          items={openAttempt.items}
          initialDraft={openAttempt.draft}
          initialRevision={openAttempt.revision}
          initialSavedAt={openAttempt.savedAt}
          dueAt={assignment.dueAt}
          allowLate={assignment.allowLate}
          serverNow={now.toISOString()}
          grammarLinks={grammarLinks}
          study={
            studyPacing.length
              ? {
                  startedAt: openAttempt.startedAt,
                  serverNow: now.toISOString(),
                  pacing: studyPacing,
                }
              : null
          }
          exam={
            exam
              ? {
                  handInAt: examHandInAt(
                    openAttempt.startedAt,
                    exam.timeLimitMinutes,
                    assignment.dueAt,
                    assignment.allowLate,
                  ),
                  serverNow: now.toISOString(),
                  startedAt: openAttempt.startedAt,
                  pacing: planExamPacing(
                    exam.level,
                    exam.timeLimitMinutes,
                    openAttempt.sections ?? [],
                    openAttempt.startedAt,
                  ),
                  answerSeconds: openAttempt.answerSeconds ?? {},
                }
              : null
          }
        />
      ) : null}
      {!openAttempt && (
        <div className="form-card">
          {lastScore && (
            <div className="result-summary">
              <ScoreRing
                percent={toPercent(lastScore.score, lastScore.maxScore)}
                label={`${lastScore.score} trên ${lastScore.maxScore} điểm`}
              />
              <div>
                <p className="result-headline">
                  {lastScore.score}/{lastScore.maxScore} điểm
                </p>
                <p className="muted">
                  Lượt {lastScore.attemptNo}, {lastScore.passed ? "đã đạt" : "chưa đạt"}
                </p>
              </div>
            </div>
          )}
          {blocker && <p>{blocker}</p>}
          {exam && !blocker && (
            <div className="notice-panel">
              {examParts.length > 1 ? (
                <>
                  <p>
                    <strong>
                      {exam.timeLimitMinutes} phút, {examParts.length} phần
                    </strong>
                    , mỗi phần một giờ riêng như đề thật:
                  </p>
                  <ol className="exam-part-plan">
                    {examParts.map((part) => (
                      <li key={part.section}>
                        <span className="exam-part-name">
                          {JLPT_SECTION_SHORT_LABELS[part.section]}
                        </span>
                        <span className="exam-part-meta">
                          {part.lastPosition - part.firstPosition + 1} câu · {part.minutes} phút
                        </span>
                      </li>
                    ))}
                  </ol>
                  <ul className="exam-rules">
                    <li>Hết giờ phần nào, phần đó khoá và tự sang phần sau.</li>
                    <li>Làm xong sớm: bấm Nộp phần này để sang phần sau ngay.</li>
                    <li>Không quay lại phần đã qua.</li>
                    <li>
                      Cần nghỉ giữa chừng: bấm Tạm dừng, đồng hồ dừng và câu hỏi được ẩn; Làm tiếp
                      thì chạy tiếp. Giờ đóng đề của lớp không dừng theo.
                    </li>
                    <li>
                      Phần nghe phát liền một mạch như phòng thi: mỗi câu một lần, vài giây chọn đáp
                      án rồi tự sang câu sau, và không tạm dừng được, nên nghỉ trước khi sang phần
                      này.
                    </li>
                  </ul>
                </>
              ) : (
                <p>
                  {exam.timeLimitMinutes} phút, tính từ lúc bấm Bắt đầu thi; hết giờ tự nộp. Mỗi câu
                  nghe chỉ phát một lần. Cần nghỉ giữa chừng thì bấm Tạm dừng: đồng hồ dừng tại chỗ,
                  Làm tiếp thì chạy tiếp.
                </p>
              )}
              {structureGap && (
                <p className="small">
                  Đề này không theo đúng cấu trúc đề thật ({structureGap}), nên điểm /180 chỉ để
                  tham khảo.
                </p>
              )}
              {isShortened && minutesToDue !== null && (
                <p>
                  <strong>Chỉ còn {Math.max(minutesToDue, 0)} phút tới hạn.</strong> Bài tự nộp lúc
                  hạn
                  {missedParts.length
                    ? `, nên ${missedParts.join(" và ")} sẽ không kịp làm hết. Nên bắt đầu khi còn đủ ${exam.timeLimitMinutes} phút.`
                    : "."}
                </p>
              )}
            </div>
          )}
          {/* A finished assignment opens on its results; a new attempt is the second choice, since
              it cannot be cancelled and its score replaces the one shown everywhere. */}
          <div className="button-row">
            {hasSubmitted && (
              <Link href={`/assignments/${assignment.id}/results`} className={buttonVariants()}>
                Xem kết quả
                <LinkPending />
              </Link>
            )}
            {/* The owner of a self-study class takes a finished exam again as a new exam. */}
            {exam && hasSubmitted && view.isClassOwner && (
              <ReopenExamForm assignmentId={assignment.id} label="Làm lại đề này" />
            )}
            {!blocker && (
              <StartAttemptButton
                assignmentId={assignment.id}
                label={startLabel}
                variant={hasSubmitted ? "outline" : "default"}
              />
            )}
          </div>
          {hasSubmitted && !blocker && (
            <p className="small muted">
              Khi bạn nộp lượt mới, điểm lượt mới sẽ thay điểm cũ, kể cả khi thấp hơn.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
