"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { takeAttemptStarted } from "@/components/classroom/attempt-started";
import { AnswerFeedback } from "@/components/classroom/answer-feedback";
import {
  readAttemptView,
  saveAttemptView,
  useIsPhoneWidth,
} from "@/components/classroom/attempt-view";
import { playFeedbackSound } from "@/components/feedback-sound";
import { SoundToggle } from "@/components/sound-toggle";
import { QuestionField } from "@/components/classroom/question-field";
import { QuestionMap } from "@/components/classroom/question-map";
import { useDraftSync } from "@/components/classroom/use-draft-sync";
import { DeadlineCountdown } from "@/components/classroom/deadline-countdown";
import { ExamListeningRun } from "@/components/classroom/exam-listening-run";
import { ExamTimer } from "@/components/classroom/exam-timer";
import { StudyClock } from "@/components/classroom/study-clock";
import { QuestionCredits } from "@/components/classroom/question-credits";
import { Button } from "@/components/ui/button";
import {
  answerLang,
  correctChoiceIndexes,
  countBlankAnswers,
  describeCorrectAnswer,
  isListeningQuestion,
  MAX_RECORDED_LISTENS,
} from "@/lib/assignment";
import { signInPath } from "@/lib/auth-paths";
import { findGrammarLinks, grammarRefs } from "@/lib/grammar-links";
import { finishSection, openSectionIndex, scheduleExamSections } from "@/lib/exam-sections";
import { describeParticleSlip, gradeQuestion } from "@/lib/grading/grade";
import { DEFAULT_ANSWER_SECONDS } from "@/lib/exam-listening";
import { correctStreakAt, tallyChecked } from "@/lib/practice-progress";
import { isBlankAnswer } from "@/lib/grading/raw-answer";
import { JLPT_SECTION_SHORT_LABELS } from "@/lib/jlpt";
import { formatStudyDateTime } from "@/lib/study-days";

import type { GrammarLinks } from "@/lib/grammar-links";
import type { ExamPacingStep } from "@/lib/jlpt";
import type { CheckedAnswer } from "@/lib/practice-progress";
import type { ListeningClip } from "@/components/classroom/exam-listening-run";
import type { AttemptView } from "@/components/classroom/attempt-view";
import type { QuestionMapItem } from "@/components/classroom/question-map";
import type { SyncStatus } from "@/components/classroom/use-draft-sync";
import type { AssignmentMode, AttemptDraft, AttemptItem } from "@/lib/assignment";
import type { RawAnswer } from "@/lib/grading/raw-answer";
import type { KeyboardEvent } from "react";

export // The widest screen with the phone layout, as in app/styles.
const PHONE_WIDTH = 600;

interface AttemptRunnerProps {
  userId: string;
  assignmentId: string;
  submissionId: string;
  mode: AssignmentMode;
  items: AttemptItem[];
  initialDraft: AttemptDraft;
  initialRevision: number;
  initialSavedAt: string;
  // The server's clock when the page was made, so a device clock that runs fast or slow does not
  // move the deadline countdown or hand an attempt in early.
  serverNow: string;
  dueAt?: string | null;
  allowLate?: boolean;
  // A timed mock exam: when the page hands the attempt in, and the server's clock at render.
  // pacing: the exam's sections in order with their minutes; with two or more, the exam is taken
  // section by section, each closing when its time runs out (lib/exam-sections.ts).
  exam?: {
    handInAt: string;
    serverNow: string;
    startedAt: string;
    pacing?: ExamPacingStep[];
    // Seconds to mark each listening answer before the next clip of the run starts.
    answerSeconds?: Readonly<Record<string, number>>;
  } | null;
  // Class lessons by grammar id: a checked practice answer links the point it tests.
  grammarLinks?: GrammarLinks;
  // Practice in test order: the real test's time for the same questions, shown counting up.
  study?: { startedAt: string; serverNow: string; pacing: ExamPacingStep[] } | null;
}

const STATUS_TEXT: Record<SyncStatus, string> = {
  saved: "Đã lưu",
  pending: "Có thay đổi chưa lưu",
  saving: "Đang lưu…",
  offline: "Mất kết nối. Câu trả lời được giữ trên máy này và sẽ lưu khi có mạng.",
  error: "Chưa lưu được lên máy chủ.",
  conflict: "Có bản lưu mới hơn từ tab hoặc thiết bị khác.",
  signed_out: "Phiên đăng nhập đã hết. Câu trả lời vẫn được giữ trên máy này.",
  submitted: "Lượt này đã được nộp.",
  closed: "Giáo viên đã đóng bài này.",
  past_due: "Đã quá hạn nộp.",
  paused: "Đề đang tạm dừng ở tab hoặc thiết bị khác.",
  stale: "Đang tải câu trả lời mới nhất…",
};

const READ_ONLY_STATUSES: readonly SyncStatus[] = [
  "conflict",
  "submitted",
  "closed",
  "past_due",
  "paused",
  "stale",
];

// Short sets fit on one screen; the question map helps from this many questions on.
const QUESTION_MAP_MIN = 6;

type FocusTarget = "card" | "field";

// A card counts as the one being read once its bottom is this far below the top of the window.
const READING_TOP = 120;

// The server's time now, from this device's clock and its measured offset.
function serverTimeNow(clockOffset: number) {
  return new Date(Date.now() + clockOffset).toISOString();
}

const VIEW_OPTIONS: readonly { value: AttemptView; label: string }[] = [
  { value: "single", label: "Từng câu" },
  { value: "all", label: "Cả bài" },
];

export function AttemptRunner({
  userId,
  assignmentId,
  submissionId,
  mode,
  items,
  initialDraft,
  initialRevision,
  initialSavedAt,
  serverNow,
  dueAt = null,
  allowLate = true,
  exam = null,
  grammarLinks,
  study = null,
}: AttemptRunnerProps) {
  const router = useRouter();
  const views = items.map((item) => item.view);
  const sync = useDraftSync({
    userId,
    submissionId,
    views,
    initialDraft,
    initialRevision,
    initialSavedAt,
  });
  // The server's clock minus this device's, so a clock that runs fast or slow moves nothing.
  const [clockOffset] = useState(() => (exam ? Date.parse(exam.serverNow) - Date.now() : 0));
  const sectionPacing = exam?.pacing && exam.pacing.length > 1 ? exam.pacing : null;
  const finishedSections = sync.draft.finishedSections;
  const windows = useMemo(
    () =>
      sectionPacing && exam
        ? scheduleExamSections(sectionPacing, exam.startedAt, finishedSections)
        : [],
    [exam, finishedSections, sectionPacing],
  );
  // The open section; past the last one the clock hands the attempt in, so the last stays shown.
  const [sectionIndex, setSectionIndex] = useState(() =>
    Math.min(openSectionIndex(windows, Date.now() + clockOffset), Math.max(windows.length - 1, 0)),
  );
  const [sectionNotice, setSectionNotice] = useState("");
  const openWindow = windows[sectionIndex] ?? null;
  // The questions on screen: the open section's, or the whole set.
  const firstShown = openWindow ? openWindow.firstPosition - 1 : 0;
  const lastShown = openWindow ? openWindow.lastPosition - 1 : items.length - 1;
  const isLastSection = !openWindow || sectionIndex === windows.length - 1;
  const [currentIndex, setCurrentIndex] = useState(firstShown);
  // Rendered only in the browser (attempt-runner-loader.tsx), so storage can be read here.
  const [view, setView] = useState<AttemptView>(readAttemptView);
  // One question at a time renders only that question: a 98-question mock exam was 5 000 elements,
  // all re-rendered on every keystroke. Answers live in the draft, not in the fields.
  const isPhoneWidth = useIsPhoneWidth();
  const isSingle = view === "single" || isPhoneWidth;
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  // Pausing an exam saves the draft, then stops its clock on the server; the page then shows the
  // paused exam instead of this runner.
  const [isPausing, setIsPausing] = useState(false);
  const [pauseMessage, setPauseMessage] = useState("");
  const listRef = useRef<HTMLOListElement>(null);
  const previousRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const submitTriggerRef = useRef<HTMLButtonElement>(null);
  const sectionTopRef = useRef<HTMLDivElement>(null);
  const runnerRef = useRef<HTMLDivElement>(null);
  const isReadOnly = READ_ONLY_STATUSES.includes(sync.status) || isSubmitting;
  const blankCount = countBlankAnswers(views, sync.draft);
  const answeredCount = items.length - blankCount;
  const shownViews = views.slice(firstShown, lastShown + 1);
  // The submit dialog counts what can still be answered: the open section's blanks.
  const blankToAnswer = openWindow ? countBlankAnswers(shownViews, sync.draft) : blankCount;
  // A section taken alone counts its own questions, like the question map above it.
  const progressTotal = openWindow ? shownViews.length : items.length;
  const progressDone = openWindow ? shownViews.length - blankToAnswer : answeredCount;
  const confirmLabel = isLastSection ? "Xác nhận nộp" : `Nộp phần ${sectionIndex + 1}`;
  const assignmentPath = `/assignments/${assignmentId}`;

  useEffect(() => {
    // Where the first question already shows under the heading, the page stays as it is.
    if (takeAttemptStarted(assignmentId) && window.innerWidth <= PHONE_WIDTH) {
      runnerRef.current?.scrollIntoView({ block: "start" });
    }
  }, [assignmentId]);

  // The rendered draft by default; handing in passes the latest one, which already holds the
  // field the blur just finished.
  function isAnswerCorrect(item: AttemptItem, answers = sync.draft.answers) {
    return (
      item.answerKey !== null && gradeQuestion(item.answerKey, answers[item.view.id]).isCorrect
    );
  }

  // The listening section of a mock exam runs as one recording, as in the exam room.
  const listeningClips: ListeningClip[] =
    exam && openWindow?.section === "listening"
      ? items.slice(firstShown, lastShown + 1).flatMap((item, offset) =>
          item.view.type === "listen"
            ? [
                {
                  id: item.view.id,
                  audio: item.view.audio,
                  position: firstShown + offset + 1,
                  answerSeconds: exam.answerSeconds?.[item.view.id] ?? DEFAULT_ANSWER_SECONDS,
                },
              ]
            : [],
        )
      : [];
  const isListeningRun = listeningClips.length > 0;

  // Practice with answers checked as it goes: the running count and runs of right answers.
  const checkedAnswers: CheckedAnswer[] =
    mode === "practice"
      ? items.map((item) => ({
          isChecked: item.answerKey !== null && sync.draft.checked.includes(item.view.id),
          isCorrect: isAnswerCorrect(item),
        }))
      : [];
  const tally = tallyChecked(checkedAnswers);

  function describeMapItem(item: AttemptItem): QuestionMapItem {
    const isChecked = sync.draft.checked.includes(item.view.id);
    if (mode === "practice" && item.answerKey && isChecked) {
      return { id: item.view.id, state: isAnswerCorrect(item) ? "correct" : "wrong" };
    }
    const isBlank = isBlankAnswer(sync.draft.answers[item.view.id]);
    return { id: item.view.id, state: isBlank ? "blank" : "answered" };
  }

  function handleAnswerChange(questionId: string, value: RawAnswer) {
    sync.updateDraft((current) => ({
      ...current,
      answers: { ...current.answers, [questionId]: value },
    }));
  }

  function handleCheck(questionId: string) {
    const item = items.find((candidate) => candidate.view.id === questionId);
    if (item?.answerKey) {
      const answer = sync.readDraft().answers[item.view.id];
      playFeedbackSound(gradeQuestion(item.answerKey, answer).isCorrect ? "correct" : "wrong");
    }
    sync.updateDraft((current) => ({ ...current, checked: [...current.checked, questionId] }));
  }

  function handleListen(questionId: string) {
    sync.updateDraft((current) => ({
      ...current,
      listens: {
        ...current.listens,
        [questionId]: Math.min(MAX_RECORDED_LISTENS, (current.listens[questionId] ?? 0) + 1),
      },
    }));
  }

  // Phones show one question at a time, so the card is rendered before it can take focus. Focus
  // goes to the card for jumps (no keyboard pops up) and to the answer field for Enter. Without a
  // focus target (the Câu trước/Câu sau buttons) focus stays on the button, but a new card whose
  // top is above the screen is brought into view so the learner does not scroll back up.
  // Only the open section's cards are rendered, so a card is found by its question index.
  function cardAt(index: number) {
    return listRef.current?.querySelector<HTMLElement>(`[data-index="${index}"]`) ?? null;
  }

  // The listening run shows the question whose clip starts, as the booklet page in the room.
  // It can fire while the section mounts, so it moves without flushSync and scrolls next frame.
  function handleClipStart(questionId: string) {
    const index = items.findIndex((item) => item.view.id === questionId);
    if (index === -1) {
      return;
    }
    setCurrentIndex(index);
    window.requestAnimationFrame(() => {
      const card = cardAt(index);
      if (!(card instanceof HTMLElement)) {
        return;
      }
      card.scrollIntoView({ block: "nearest" });
      // One question at a time hides the card that held focus: focus follows to the new one.
      const focused = document.activeElement;
      if (!(focused instanceof HTMLElement) || focused === document.body || !focused.offsetParent) {
        card.focus({ preventScroll: true });
      }
    });
  }

  // Câu trước and Câu sau turn off at the first and last question; the focus moves to the other
  // one rather than drop to the page.
  function handleNavMove(nextIndex: number) {
    handleMove(nextIndex);
    if (nextIndex <= firstShown) {
      nextRef.current?.focus({ preventScroll: true });
    } else if (nextIndex >= lastShown) {
      previousRef.current?.focus({ preventScroll: true });
    }
  }

  // Closing the confirm brings the focus back to the button that opened it.
  function cancelConfirm() {
    flushSync(() => setIsConfirming(false));
    submitTriggerRef.current?.focus({ preventScroll: true });
  }

  function handleMove(nextIndex: number, focus?: FocusTarget) {
    // The field being typed in leaves the page with its question, which fires no blur.
    if (isSingle && nextIndex !== currentIndex) {
      finishTyping();
    }
    flushSync(() => setCurrentIndex(nextIndex));
    void sync.flush();
    const card = cardAt(nextIndex);
    if (!(card instanceof HTMLElement)) {
      return;
    }
    const field = card.querySelector<HTMLElement>("input:not(:disabled)");
    if (focus === "field" && field) {
      field.focus();
      return;
    }
    if (focus) {
      card.focus({ preventScroll: true });
    }
    card.scrollIntoView({ block: card.getBoundingClientRect().top < 0 ? "start" : "nearest" });
  }

  // The check button gives way to the feedback, which would drop focus back to the page; it goes
  // to the card instead, as after Enter, without scrolling away from the feedback just shown.
  function handleCheckButton(index: number) {
    flushSync(() => handleCheck(items[index].view.id));
    const card = cardAt(index);
    if (card instanceof HTMLElement) {
      card.focus({ preventScroll: true });
    }
  }

  // Enter checks a practice answer, then a second Enter (on the locked card) moves to the next
  // question. The last question never opens the submit dialog, so Enter cannot submit by accident.
  function handleEnter(index: number) {
    const item = items[index];
    const latest = sync.readDraft();
    const canCheck =
      mode === "practice" &&
      item.answerKey !== null &&
      !isReadOnly &&
      !latest.checked.includes(item.view.id) &&
      !isBlankAnswer(latest.answers[item.view.id]);
    if (canCheck) {
      flushSync(() => handleCheck(item.view.id));
      handleMove(index, "card");
      return;
    }
    if (index < lastShown) {
      handleMove(index + 1, "field");
    }
  }

  function handleCardKeyDown(event: KeyboardEvent<HTMLLIElement>, index: number) {
    if (event.key === "Enter" && event.target === event.currentTarget) {
      event.preventDefault();
      handleEnter(index);
    }
  }

  function handleFirstBlank() {
    const firstBlank = items.findIndex(
      (item, index) =>
        index >= firstShown &&
        index <= lastShown &&
        isBlankAnswer(sync.draft.answers[item.view.id]),
    );
    setIsConfirming(false);
    if (firstBlank >= 0) {
      handleMove(firstBlank, "card");
    }
  }

  // Switching to one question keeps the learner where they were reading; switching back to the
  // whole set scrolls to the question they were on.
  function handleViewChange(next: AttemptView) {
    if (next === view) {
      return;
    }
    if (next === "single") {
      const cards = Array.from(listRef.current?.children ?? []);
      const reading = cards.find((card) => card.getBoundingClientRect().bottom > READING_TOP);
      const readingIndex = reading instanceof HTMLElement ? Number(reading.dataset.index) : NaN;
      if (Number.isInteger(readingIndex)) {
        flushSync(() => setCurrentIndex(readingIndex));
      }
    }
    flushSync(() => setView(next));
    saveAttemptView(next);
    const card = cardAt(currentIndex);
    if (next === "all" && card) {
      card.scrollIntoView({ block: "start" });
    }
  }

  function handleReload() {
    sync.discardLocalCopy();
    router.refresh();
  }

  // AnswerInput turns a trailing romaji "n" into ん when its field loses focus. A hand-in nobody
  // clicked (time up, a deadline) keeps the focus in the field, and Safari does not focus a clicked
  // button, so the field is left first: "nihon" goes in as にほん, not にほn.
  function finishTyping() {
    const active = document.activeElement;
    if (active instanceof HTMLInputElement && active.classList.contains("answer-input")) {
      active.blur();
    }
  }

  // The last saved and unsaved answers go in a minute before a deadline that refuses late work.
  function handleAutoSubmit() {
    if (isReadOnly) {
      return;
    }
    setIsConfirming(false);
    void handleSubmit();
  }

  // Opens a later section on its first question; the closed one is gone from the screen.
  function openSection(index: number, notice: string) {
    const next = windows[index];
    if (!next) {
      return;
    }
    finishTyping();
    flushSync(() => {
      setSectionIndex(index);
      setCurrentIndex(next.firstPosition - 1);
      setIsConfirming(false);
      setSectionNotice(notice);
    });
    void sync.flush();
    // The notice and the new section's name come first, above its first question.
    sectionTopRef.current?.scrollIntoView({ block: "start" });
  }

  // The open section's time ran out: the answers given so far stay, the next section opens.
  function handleSectionEnd(now: number) {
    const next = Math.min(openSectionIndex(windows, now), windows.length - 1);
    if (next > sectionIndex) {
      openSection(
        next,
        `Hết giờ phần ${sectionIndex + 1}. Đã chuyển sang phần ${next + 1}: ${JLPT_SECTION_SHORT_LABELS[windows[next].section]}.`,
      );
    }
  }

  // "Nộp phần này": the section closes now and the next opens with its full minutes.
  function handleFinishSection() {
    if (!openWindow || isLastSection) {
      return;
    }
    const at = serverTimeNow(clockOffset);
    sync.updateDraft((current) => ({
      ...current,
      finishedSections: finishSection(windows, current.finishedSections, sectionIndex, at),
    }));
    openSection(
      sectionIndex + 1,
      `Đã nộp phần ${sectionIndex + 1}. Bắt đầu phần ${sectionIndex + 2}: ${JLPT_SECTION_SHORT_LABELS[windows[sectionIndex + 1].section]}.`,
    );
  }

  // "Tạm dừng": save everything, then stop the clock on the server. The page is refreshed into the
  // paused view; if any step fails the exam goes on here, its clock never having stopped. The
  // listening section has no pause (no button here, and the server refuses it).
  async function handlePause() {
    if (!exam || isPausing || isReadOnly) {
      return;
    }
    finishTyping();
    setIsPausing(true);
    setPauseMessage("");
    const saving = await sync.flush();
    if (saving !== "saved") {
      setIsPausing(false);
      setPauseMessage(
        saving === "paused"
          ? STATUS_TEXT.paused
          : "Chưa lưu được bài lên máy chủ nên chưa tạm dừng được. Kiểm tra mạng rồi thử lại.",
      );
      return;
    }
    try {
      const response = await fetch(`/api/submissions/${submissionId}/pause`, { method: "POST" });
      // An exam that ended meanwhile (time up, closed, handed in) is shown as it now is.
      const data: unknown = response.ok ? null : await response.json().catch(() => null);
      const code =
        data && typeof data === "object" && "code" in data && typeof data.code === "string"
          ? data.code
          : "";
      if (response.ok || ["past_due", "closed", "submitted"].includes(code)) {
        router.refresh();
        return;
      }
      setPauseMessage(
        code === "listening"
          ? "Phần nghe không tạm dừng được, như ở phòng thi."
          : "Chưa tạm dừng được. Bạn thử lại nhé.",
      );
    } catch {
      setPauseMessage("Mất kết nối nên chưa tạm dừng được. Kiểm tra mạng rồi thử lại.");
    }
    setIsPausing(false);
  }

  async function handleSubmit() {
    finishTyping();
    setIsSubmitting(true);
    setSubmitMessage("");
    // Practice keys are on the page already; with a wrong answer the review opens on the
    // mistakes. Test answers stay hidden, so their results open unfiltered.
    const latestAnswers = sync.readDraft().answers;
    const hasWrongPractice =
      mode === "practice" &&
      items.some((item) => item.answerKey && !isAnswerCorrect(item, latestAnswers));
    const outcome = await sync.submit();
    if (outcome.isSubmitted && outcome.resultsUrl) {
      router.push(hasWrongPractice ? `${outcome.resultsUrl}?outcome=wrong` : outcome.resultsUrl);
      return;
    }
    setIsSubmitting(false);
    setIsConfirming(false);
    setSubmitMessage(outcome.message ?? "");
  }

  return (
    <div ref={runnerRef} className="attempt-runner" data-view={view}>
      {sync.notice && <p className="notice-panel">{sync.notice}</p>}
      {sync.status === "conflict" && (
        <div className="notice-panel" role="alert">
          <p>
            Bài làm vừa được lưu từ tab hoặc thiết bị khác. Tải bản mới nhất để tiếp tục, tránh ghi
            đè câu trả lời mới hơn.
          </p>
          <Button onClick={handleReload}>Tải bản mới nhất</Button>
        </div>
      )}
      {sync.status === "paused" && (
        <div className="notice-panel" role="alert">
          <p>
            Đề đang tạm dừng ở tab hoặc thiết bị khác, nên bài này không lưu thêm được. Tải lại để
            xem đề đã dừng và làm tiếp.
          </p>
          <Button onClick={handleReload}>Tải lại</Button>
        </div>
      )}
      {sync.status === "submitted" && (
        <p className="notice-panel" role="status">
          Lượt này đã được nộp. <Link href={`${assignmentPath}/results`}>Xem kết quả</Link>
        </p>
      )}
      {sync.status === "signed_out" && (
        <p className="notice-panel" role="alert">
          Phiên đăng nhập đã hết. <Link href={signInPath(assignmentPath)}>Đăng nhập lại</Link> để
          lưu tiếp; câu trả lời vẫn ở trên máy này.
        </p>
      )}
      <div ref={sectionTopRef} className="exam-section-top">
        {sectionNotice && (
          <p className="notice-panel" role="status">
            {sectionNotice}
          </p>
        )}
        {openWindow && (
          <>
            <h2 className="exam-section-head">
              Phần {sectionIndex + 1}/{windows.length}:{" "}
              {JLPT_SECTION_SHORT_LABELS[openWindow.section]}
              <span className="small muted">
                {" "}
                · câu {openWindow.firstPosition}–{openWindow.lastPosition}
              </span>
            </h2>
            {/* Where the exam stands: parts done, the open one, and the minutes of those ahead. */}
            <ol className="exam-steps" aria-label="Các phần của đề">
              {windows.map((window, index) => {
                let state = "next";
                if (index < sectionIndex) {
                  state = "done";
                } else if (index === sectionIndex) {
                  state = "current";
                }
                return (
                  <li
                    key={window.section}
                    data-state={state}
                    aria-current={state === "current" ? "step" : undefined}
                  >
                    <span className="exam-step-mark" aria-hidden="true">
                      {state === "done" ? "✓" : index + 1}
                    </span>
                    <span className="exam-step-label">
                      {JLPT_SECTION_SHORT_LABELS[window.section]}
                      {state === "next" ? ` · ${window.minutes} phút` : ""}
                      {state === "done" ? " (đã khoá)" : ""}
                    </span>
                  </li>
                );
              })}
            </ol>
          </>
        )}
      </div>
      <div className="attempt-head">
        {lastShown - firstShown + 1 >= QUESTION_MAP_MIN && (
          <QuestionMap
            items={items.slice(firstShown, lastShown + 1).map(describeMapItem)}
            firstNumber={firstShown + 1}
            currentIndex={currentIndex - firstShown}
            onSelect={(index) => handleMove(firstShown + index, "card")}
          />
        )}
        <div className="attempt-head-tools">
          {mode === "practice" && <SoundToggle />}
          {items.length > 1 && (
            <div className="attempt-view-toggle" role="group" aria-label="Cách hiện câu hỏi">
              {VIEW_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={view === option.value}
                  onClick={() => handleViewChange(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <ol ref={listRef} className="attempt-questions" aria-label="Câu hỏi" start={firstShown + 1}>
        {items.map((item, index) => {
          // A section taken alone shows only its own questions; closed ones never come back.
          if (index < firstShown || index > lastShown || (isSingle && index !== currentIndex)) {
            return null;
          }
          const raw = sync.draft.answers[item.view.id];
          const isChecked = sync.draft.checked.includes(item.view.id);
          const answerKey = item.answerKey;
          return (
            <li
              key={item.view.id}
              className="question-card"
              data-index={index}
              data-current={index === currentIndex}
              tabIndex={-1}
              onKeyDown={(event) => handleCardKeyDown(event, index)}
              // With the whole set shown, the question being answered is the current one.
              onFocus={() => setCurrentIndex(index)}
            >
              <QuestionField
                view={item.view}
                position={index + 1}
                total={items.length}
                value={raw}
                isLocked={isReadOnly || isPausing || isChecked}
                onAnswerChange={(value) => handleAnswerChange(item.view.id, value)}
                listenCount={sync.draft.listens[item.view.id] ?? 0}
                onListen={() => handleListen(item.view.id)}
                isSinglePassListening={exam !== null}
                isInListeningRun={isListeningRun}
                onEnter={() => handleEnter(index)}
                revealedChoices={
                  mode === "practice" && answerKey && isChecked
                    ? correctChoiceIndexes(answerKey)
                    : null
                }
              />
              {mode === "practice" && answerKey && isChecked && (
                <AnswerFeedback
                  isCorrect={gradeQuestion(answerKey, raw).isCorrect}
                  correctText={describeCorrectAnswer(answerKey)}
                  explain={answerKey.explain}
                  transcript={isListeningQuestion(answerKey) ? answerKey.transcript : undefined}
                  lang={answerLang(item.view)}
                  transcriptLang={item.view.lang}
                  grammarLinks={findGrammarLinks(grammarRefs(answerKey.tags), grammarLinks)}
                  hint={describeParticleSlip(answerKey, raw)}
                  streak={correctStreakAt(checkedAnswers, index)}
                />
              )}
              {mode === "practice" && answerKey && !isChecked && (
                <Button
                  variant="outline"
                  disabled={isReadOnly || isBlankAnswer(raw)}
                  onClick={() => handleCheckButton(index)}
                >
                  Kiểm tra câu này
                </Button>
              )}
              {/* On a phone the next step takes the check button's place, so a long daily set
                  needs no scrolling down to Câu sau and back up to the next prompt. */}
              {mode === "practice" && answerKey && isChecked && (
                <div className="question-next" data-last={index === items.length - 1}>
                  {index < items.length - 1 ? (
                    <Button onClick={() => handleMove(index + 1, "card")}>Câu sau ›</Button>
                  ) : (
                    !isReadOnly && <Button onClick={() => setIsConfirming(true)}>Nộp bài</Button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <div className="question-nav">
        <Button
          ref={previousRef}
          variant="outline"
          disabled={currentIndex <= firstShown}
          onClick={() => handleNavMove(currentIndex - 1)}
        >
          Câu trước
        </Button>
        <span className="small muted">
          {currentIndex + 1} / {items.length}
        </span>
        <Button
          ref={nextRef}
          variant="outline"
          disabled={currentIndex >= lastShown}
          onClick={() => handleNavMove(currentIndex + 1)}
        >
          Câu sau
        </Button>
      </div>
      <QuestionCredits credits={views.map((view) => view.credit)} />
      <div className="attempt-toolbar">
        {isConfirming && (
          <section
            className="submit-confirm"
            aria-labelledby="confirm-title"
            onKeyDown={(event) => {
              if (event.key === "Escape" && !isSubmitting) {
                event.preventDefault();
                cancelConfirm();
              }
            }}
          >
            <h2 id="confirm-title">
              {isLastSection ? "Nộp bài?" : `Nộp phần ${sectionIndex + 1}?`}
            </h2>
            <p>
              {blankToAnswer > 0
                ? `Còn ${blankToAnswer} câu${openWindow ? " của phần này" : ""} chưa trả lời; câu trống tính 0 điểm.`
                : `Bạn đã trả lời tất cả câu hỏi${openWindow ? " của phần này" : ""}.`}{" "}
              {!isLastSection &&
                (windows[sectionIndex + 1]?.section === "listening"
                  ? "Phần sau là Nghe hiểu: audio phát ngay khi bạn nộp, mỗi câu một lần và không tạm dừng được. Hãy đeo tai nghe và chỉnh âm lượng trước; không quay lại phần này được."
                  : "Phần sau bắt đầu ngay với đủ giờ của nó; không quay lại phần này được.")}
              {isLastSection &&
                (mode === "test"
                  ? "Sau khi nộp không sửa được câu trả lời."
                  : "Sau khi nộp sẽ xem được điểm và giải thích.")}
            </p>
            <div className="button-row">
              <Button
                autoFocus
                disabled={isSubmitting}
                onClick={isLastSection ? handleSubmit : handleFinishSection}
              >
                {isSubmitting ? "Đang nộp…" : confirmLabel}
              </Button>
              {blankToAnswer > 0 && (
                <Button variant="outline" disabled={isSubmitting} onClick={handleFirstBlank}>
                  Đến câu chưa làm
                </Button>
              )}
              <Button variant="ghost" disabled={isSubmitting} onClick={cancelConfirm}>
                Làm tiếp
              </Button>
            </div>
          </section>
        )}
        {isListeningRun && (
          <ExamListeningRun
            key={sectionIndex}
            clips={listeningClips}
            initialListens={sync.draft.listens}
            isLocked={isReadOnly}
            onListen={handleListen}
            onClipStart={handleClipStart}
          />
        )}
        {exam ? (
          <ExamTimer
            handInAt={
              windows.length
                ? new Date(
                    Math.min(
                      Date.parse(exam.handInAt),
                      Date.parse(windows[windows.length - 1].endsAt),
                    ),
                  ).toISOString()
                : exam.handInAt
            }
            clockOffset={clockOffset}
            section={
              openWindow ? { window: openWindow, index: sectionIndex, count: windows.length } : null
            }
            onSectionEnd={handleSectionEnd}
            onAutoSubmit={handleAutoSubmit}
            onPause={openWindow?.section === "listening" ? undefined : handlePause}
            isPausing={isPausing}
            isPauseDisabled={isReadOnly || isConfirming}
          />
        ) : (
          <>
            {study && (
              <StudyClock
                startedAt={study.startedAt}
                serverNow={study.serverNow}
                pacing={study.pacing}
                onJump={(position) => handleMove(position - 1, "card")}
              />
            )}
            <DeadlineCountdown
              dueAt={dueAt}
              allowLate={allowLate}
              serverNow={serverNow}
              onAutoSubmit={handleAutoSubmit}
            />
          </>
        )}
        {pauseMessage && (
          <p className="error-text" role="alert">
            {pauseMessage}
          </p>
        )}
        {/* A long set scrolls far from the question map; the bar keeps the count in sight. */}
        <div className="attempt-progress">
          <span className="small">
            {openWindow ? "Phần này: đã trả lời " : "Đã trả lời "}
            <strong>{progressDone}</strong>/{progressTotal}
          </span>
          <progress value={progressDone} max={progressTotal} aria-label="Số câu đã trả lời" />
        </div>
        {tally.checked > 0 && (
          <p className="attempt-tally small">
            Đúng <strong>{tally.correct}</strong>/{tally.checked} câu đã kiểm tra
          </p>
        )}
        <p className="save-status" data-state={sync.status} role="status" aria-live="polite">
          {exam && sync.status === "past_due" ? "Đã hết giờ làm bài." : STATUS_TEXT[sync.status]}
          {sync.status === "saved" && ` lúc ${formatStudyDateTime(sync.savedAt)}`}
        </p>
        <div className="button-row">
          {(sync.status === "offline" || sync.status === "error") && (
            <Button variant="ghost" onClick={sync.retry}>
              Thử lưu lại
            </Button>
          )}
          {!isConfirming && (
            <Button
              ref={submitTriggerRef}
              disabled={isReadOnly}
              onClick={() => setIsConfirming(true)}
            >
              {isLastSection ? "Nộp bài" : "Nộp phần này"}
            </Button>
          )}
        </div>
      </div>
      {submitMessage && (
        <p className="error-text" role="alert">
          {submitMessage}
        </p>
      )}
    </div>
  );
}
