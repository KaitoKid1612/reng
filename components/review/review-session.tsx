"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { AnswerFeedback } from "@/components/classroom/answer-feedback";
import { playFeedbackSound } from "@/components/feedback-sound";
import { SoundToggle } from "@/components/sound-toggle";
import { QuestionField } from "@/components/classroom/question-field";
import { StreakCard } from "@/components/progress/streak-card";
import { RatingButtons } from "@/components/review/rating-buttons";
import { REVIEW_FAILURES, sendReview } from "@/components/review/review-request";
import { VocabCardFace } from "@/components/review/vocab-card-face";
import { Button, buttonVariants } from "@/components/ui/button";
import { Celebration } from "@/components/ui/score-ring";
import { answerLang } from "@/lib/assignment";
import { REVIEW_RATINGS } from "@/lib/review-ratings";
import { isBlankAnswer } from "@/lib/grading/raw-answer";
import { stampToday, STREAK_MILESTONES } from "@/lib/study-streak";

import type { StudyCard } from "@/lib/study-streak";
import type { ReviewRequest } from "@/components/review/review-request";
import type { RawAnswer } from "@/lib/grading/raw-answer";
import type { ReviewRating } from "@/lib/review-ratings";
import type { ReviewCard } from "@/lib/server/reviews";

interface ReviewSessionProps {
  cards: ReviewCard[];
  /** The learner's week before this session. */
  studyCard: StudyCard;
  // More cards were due than one session takes; the finish screen offers the next session.
  hasMore: boolean;
}

interface MistakeOutcome {
  isCorrect: boolean;
  correctText: string;
  explain: string;
  transcript: string | null;
  correctStreak: number;
  isResolved: boolean;
}

function parseMistakeOutcome(data: Record<string, unknown>): MistakeOutcome | null {
  const { isCorrect, correctText, explain, transcript, correctStreak, isResolved } = data;
  if (
    typeof isCorrect !== "boolean" ||
    typeof correctText !== "string" ||
    typeof explain !== "string" ||
    typeof correctStreak !== "number" ||
    typeof isResolved !== "boolean"
  ) {
    return null;
  }
  return {
    isCorrect,
    correctText,
    explain,
    transcript: typeof transcript === "string" ? transcript : null,
    correctStreak,
    isResolved,
  };
}

// Where a card comes from, beside its number: a lesson's words, a level's kanji or a mistake.
function cardSourceLabel(card: ReviewCard) {
  if (card.kind === "vocab") {
    return `Từ vựng: ${card.lessonTitle}`;
  }
  return card.kind === "kanji" ? card.deckTitle : `Sổ lỗi: ${card.assignmentTitle}`;
}

export function ReviewSession({ cards, studyCard, hasMore }: ReviewSessionProps) {
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [answer, setAnswer] = useState<RawAnswer | undefined>(undefined);
  const [outcome, setOutcome] = useState<MistakeOutcome | null>(null);
  // Once an answer is sent it may have been recorded even if the response was lost, so a retry
  // resends the same answer: the server reports the result it stored for that request.
  const [isAnswerSent, setIsAnswerSent] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [message, setMessage] = useState("");
  const [reviewedCount, setReviewedCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredMistakeCount, setAnsweredMistakeCount] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);
  const requestIdRef = useRef<string | null>(null);
  // Enter finishes a pending romaji "n" right before answering, so the answer sent is read from
  // here rather than from state that has not re-rendered yet.
  const answerRef = useRef<RawAnswer | undefined>(undefined);
  const sectionRef = useRef<HTMLElement>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);
  const hasMovedRef = useRef(false);
  const card = cards[index];
  const isFlashcard = card?.kind === "vocab" || card?.kind === "kanji";

  // The buttons a learner presses give way to the next step, so focus follows: to Thẻ tiếp theo
  // once an answer is graded, and to the new card after moving on.
  useEffect(() => {
    if (outcome) {
      nextButtonRef.current?.focus();
    }
  }, [outcome]);
  useEffect(() => {
    if (hasMovedRef.current) {
      sectionRef.current?.focus({ preventScroll: true });
    }
  }, [index]);

  // On a computer a vocabulary card answers to Space (flip) and 1–4 (Quên, Khó, Nhớ, Dễ), as in
  // the lesson flashcards; keys on a field or a button keep their usual meaning.
  const keys = useRef({ isVocab: false, isFlipped, canRate: false, handleRate });
  useEffect(() => {
    keys.current = { isVocab: isFlashcard, isFlipped, canRate: !isSending, handleRate };
  });
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target;
      const current = keys.current;
      if (
        !current.isVocab ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        (target instanceof HTMLElement && target.closest("input, textarea, select, button, a"))
      ) {
        return;
      }
      if (event.key === " " && !current.isFlipped) {
        event.preventDefault();
        setIsFlipped(true);
        return;
      }
      const rating = REVIEW_RATINGS.find((value) => String(value) === event.key);
      if (rating && current.isFlipped && current.canRate) {
        event.preventDefault();
        void current.handleRate(rating);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleAnswerChange(value: RawAnswer) {
    answerRef.current = value;
    setAnswer(value);
  }

  function handleNext() {
    requestIdRef.current = null;
    hasMovedRef.current = true;
    answerRef.current = undefined;
    setIndex((value) => value + 1);
    setIsFlipped(false);
    setAnswer(undefined);
    setOutcome(null);
    setIsAnswerSent(false);
    setMessage("");
  }

  // A mistake the learner cannot answer now (a clip they could not make out) is left as it is:
  // nothing is recorded, it stays due and comes back in the next session.
  function handleSkip() {
    setSkippedCount((value) => value + 1);
    handleNext();
  }

  async function send(request: ReviewRequest) {
    requestIdRef.current ??= crypto.randomUUID();
    setIsSending(true);
    setMessage("");
    const response = await sendReview(requestIdRef.current, request);
    setIsSending(false);
    if (response.status === "ok") {
      requestIdRef.current = null;
      setReviewedCount((value) => value + 1);
      return response.data;
    }
    setMessage(REVIEW_FAILURES[response.status]);
    if (response.status === "conflict" || response.status === "not_due") {
      requestIdRef.current = null;
    }
    return null;
  }

  async function handleRate(rating: ReviewRating) {
    if (card?.kind !== "vocab" && card?.kind !== "kanji") {
      return;
    }
    const data = await send(
      card.kind === "vocab"
        ? {
            kind: "vocab",
            lessonId: card.lessonId,
            vocabId: card.vocab.id,
            rating,
            revision: card.revision,
          }
        : {
            kind: "kanji",
            level: card.level,
            kanji: card.vocab.id,
            rating,
            revision: card.revision,
          },
    );
    if (data) {
      handleNext();
    }
  }

  async function handleAnswer() {
    const current = answerRef.current;
    if (card?.kind !== "mistake" || isSending || isBlankAnswer(current)) {
      return;
    }
    setIsAnswerSent(true);
    const data = await send({
      kind: "mistake",
      assignmentId: card.assignmentId,
      questionId: card.view.id,
      answer: current,
      revision: card.revision,
    });
    const parsed = data ? parseMistakeOutcome(data) : null;
    if (parsed) {
      playFeedbackSound(parsed.isCorrect ? "correct" : "wrong");
      setOutcome(parsed);
      setAnsweredMistakeCount((value) => value + 1);
      if (parsed.isCorrect) {
        setCorrectCount((value) => value + 1);
      }
    }
  }

  let answerButtonLabel = isAnswerSent ? "Gửi lại câu trả lời" : "Trả lời";
  if (isSending) {
    answerButtonLabel = "Đang chấm…";
  }

  if (!card) {
    // The first study of the day adds today to the streak, which may reach a milestone.
    const extendsStreak = reviewedCount > 0 && !studyCard.hasStudiedToday;
    const finalCard = extendsStreak ? stampToday(studyCard) : studyCard;
    const reachedMilestone =
      extendsStreak && STREAK_MILESTONES.some((milestone) => milestone === finalCard.days);
    return (
      <div className="form-card review-done" role="status">
        <h2>{hasMore ? "Xong phiên ôn này" : "Xong phiên ôn hôm nay"}</h2>
        <p>
          Bạn đã ôn {reviewedCount} thẻ
          {correctCount > 0 ? `, trả lời đúng ${correctCount} câu trong sổ lỗi` : ""}.
          {hasMore && " Vẫn còn thẻ cần ôn hôm nay."}
        </p>
        {skippedCount > 0 && (
          <p className="muted">Bỏ qua {skippedCount} câu: các câu này sẽ quay lại ở lần ôn sau.</p>
        )}
        <div className="stat-tiles review-done-tiles">
          <div className="stat-tile">
            <strong>{reviewedCount}</strong>
            <span>thẻ đã ôn</span>
          </div>
          {answeredMistakeCount > 0 && (
            <div className="stat-tile">
              <strong>
                {correctCount}
                <small>/{answeredMistakeCount}</small>
              </strong>
              <span>câu trong sổ lỗi làm đúng</span>
            </div>
          )}
        </div>
        {reachedMilestone && (
          <p className="milestone-banner">
            <Celebration />
            Mốc mới: {finalCard.days} ngày học liên tiếp!
          </p>
        )}
        <StreakCard card={finalCard} headingLevel="h3" />
        <div className="button-row">
          {hasMore && (
            // A full load reads the next due cards; the cards of this session are done.
            <a href="/review" className={buttonVariants()}>
              Ôn tiếp
            </a>
          )}
          <Link
            href="/classes"
            className={buttonVariants({ variant: hasMore ? "outline" : "default" })}
          >
            Về Lớp của tôi
          </Link>
          <Link href="/progress" className={buttonVariants({ variant: "outline" })}>
            Xem tiến độ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="review-card"
      aria-labelledby="review-card-title"
      tabIndex={-1}
    >
      <p id="review-card-title" className="question-meta">
        <span className="review-card-count">
          Thẻ {index + 1} / {cards.length}
        </span>
        <span className="practice-top-end">
          <span className="review-card-source" title={cardSourceLabel(card)}>
            {cardSourceLabel(card)}
          </span>
          <SoundToggle />
        </span>
      </p>
      <progress className="review-progress" value={index} max={cards.length} aria-hidden="true" />
      {card.kind !== "mistake" ? (
        <>
          <VocabCardFace
            deckId={card.kind === "vocab" ? card.lessonId : `kanji-${card.level}`}
            vocab={card.vocab}
            isFlipped={isFlipped}
            onFlip={() => setIsFlipped(true)}
          />
          {isFlipped ? (
            <RatingButtons isDisabled={isSending} onRate={handleRate} />
          ) : (
            <Button className="full-width" onClick={() => setIsFlipped(true)}>
              Lật thẻ
            </Button>
          )}
        </>
      ) : (
        // A key per card starts each one fresh: listen count, audio and pieces never carry over.
        <div key={`${card.assignmentId}:${card.view.id}`} className="question-card">
          <QuestionField
            view={card.view}
            position={index + 1}
            total={cards.length}
            value={answer}
            isLocked={outcome !== null || isSending || isAnswerSent}
            onAnswerChange={handleAnswerChange}
            onEnter={() => void handleAnswer()}
            showMeta={false}
          />
          {outcome ? (
            <>
              <AnswerFeedback
                isCorrect={outcome.isCorrect}
                correctText={outcome.correctText}
                explain={outcome.explain}
                transcript={outcome.transcript}
                lang={answerLang(card.view)}
                transcriptLang={card.view.lang}
              />
              <p className="small muted">
                {outcome.isResolved
                  ? "Đã đúng 3 lần liên tiếp: câu này được tính là đã thuộc."
                  : `Chuỗi đúng: ${outcome.correctStreak}/3.`}
              </p>
              <Button ref={nextButtonRef} onClick={handleNext}>
                Thẻ tiếp theo
              </Button>
            </>
          ) : (
            // Kept at the bottom of the screen: a listening question's options run past it on a
            // phone, and the answer should not need a scroll back down after picking one.
            <div className="button-row review-actions">
              <Button disabled={isSending || isBlankAnswer(answer)} onClick={handleAnswer}>
                {answerButtonLabel}
              </Button>
              {!isAnswerSent && (
                <Button variant="outline" disabled={isSending} onClick={handleSkip}>
                  Bỏ qua câu này
                </Button>
              )}
            </div>
          )}
        </div>
      )}
      {message && (
        <div className="notice-panel" role="alert">
          <p>{message}</p>
          <Button variant="ghost" onClick={handleNext}>
            Bỏ qua thẻ này
          </Button>
        </div>
      )}
    </section>
  );
}
