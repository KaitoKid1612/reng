"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { RatingButtons } from "@/components/review/rating-buttons";
import { REVIEW_FAILURES, sendReview } from "@/components/review/review-request";
import { VocabCardFace } from "@/components/review/vocab-card-face";
import { Button, buttonVariants } from "@/components/ui/button";
import { signInPath } from "@/lib/auth-paths";
import { REVIEW_RATINGS } from "@/lib/review-ratings";

import type { ReviewRequest } from "@/components/review/review-request";
import type { KanjiLevel } from "@/lib/jlpt-kanji";
import type { ReviewRating } from "@/lib/review-ratings";
import type { VocabDeckCard } from "@/lib/server/reviews";

// Where the cards come from: a lesson's words, whose ratings are checked against the version the
// cards were read from, or a JLPT level's kanji (all of them or one group's, at `path`).
export type FlashcardSource =
  | { kind: "vocab"; lessonId: string; versionId: string }
  | { kind: "kanji"; level: KanjiLevel; path: string };

interface FlashcardDeckProps {
  source: FlashcardSource;
  cards: VocabDeckCard[];
  canSchedule: boolean;
}

function reviewRequestFor(
  source: FlashcardSource,
  cardId: string,
  rating: ReviewRating,
  revision: number | null,
): ReviewRequest {
  if (source.kind === "kanji") {
    return { kind: "kanji", level: source.level, kanji: cardId, rating, revision };
  }
  return {
    kind: "vocab",
    lessonId: source.lessonId,
    vocabId: cardId,
    rating,
    revision,
    versionId: source.versionId,
  };
}

export function FlashcardDeck({ source, cards, canSchedule }: FlashcardDeckProps) {
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [revisions, setRevisions] = useState(
    () => new Map(cards.map((card) => [card.vocab.id, card.revision])),
  );
  const [isSending, setIsSending] = useState(false);
  const [message, setMessage] = useState("");
  // Cards rated in this visit. Once every card has a rating the deck ends instead of wrapping to
  // card 1, where a second rating would reschedule cards just learned.
  const [ratedIds, setRatedIds] = useState<ReadonlySet<string>>(() => new Set());
  const requestIdRef = useRef<string | null>(null);
  const card = cards[index % cards.length];

  function handleMove(step: number) {
    requestIdRef.current = null;
    setIndex((value) => (value + step + cards.length) % cards.length);
    setIsFlipped(false);
    setMessage("");
  }

  async function handleRate(rating: ReviewRating) {
    if (!card) {
      return;
    }
    requestIdRef.current ??= crypto.randomUUID();
    setIsSending(true);
    const response = await sendReview(
      requestIdRef.current,
      reviewRequestFor(source, card.vocab.id, rating, revisions.get(card.vocab.id) ?? null),
    );
    setIsSending(false);
    if (response.status === "ok" && typeof response.data.revision === "number") {
      const revision = response.data.revision;
      setRevisions((current) => new Map(current).set(card.vocab.id, revision));
      const nextRated = new Set(ratedIds).add(card.vocab.id);
      setRatedIds(nextRated);
      if (nextRated.size < cards.length) {
        handleMove(1);
      }
      return;
    }
    if (response.status !== "ok") {
      setMessage(REVIEW_FAILURES[response.status]);
    }
  }

  // On a computer: Space flips, ← → move, 1–4 rate (Quên, Khó, Nhớ, Dễ) once flipped. Keys typed
  // into a field or pressed on a button keep their usual meaning.
  // "Lật thẻ" leaves the page when the card turns, so focus moves to the back, which a screen
  // reader then reads, instead of falling to the page.
  const sectionRef = useRef<HTMLElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (isFlipped) {
      sectionRef.current
        ?.querySelector<HTMLElement>(".flashcard-back")
        ?.focus({ preventScroll: true });
      // On a phone the buttons at the bottom edge would cover a card that starts low on the screen.
      const actions = actionsRef.current?.getBoundingClientRect();
      const face = sectionRef.current?.querySelector(".flashcard")?.getBoundingClientRect();
      if (actions && face && face.bottom > actions.top) {
        sectionRef.current?.scrollIntoView({ block: "start" });
      }
    }
  }, [isFlipped]);

  const keys = useRef({ handleMove, handleRate, isFlipped, canRate: canSchedule && !isSending });
  useEffect(() => {
    keys.current = { handleMove, handleRate, isFlipped, canRate: canSchedule && !isSending };
  });
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target;
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        (target instanceof HTMLElement && target.closest("input, textarea, select, button, a"))
      ) {
        return;
      }
      const current = keys.current;
      if (event.key === " " && !current.isFlipped) {
        event.preventDefault();
        setIsFlipped(true);
      } else if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        current.handleMove(event.key === "ArrowRight" ? 1 : -1);
      } else if (current.isFlipped && current.canRate) {
        const rating = REVIEW_RATINGS.find((value) => String(value) === event.key);
        if (rating) {
          event.preventDefault();
          void current.handleRate(rating);
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (!card) {
    return <p>{source.kind === "kanji" ? "Nhóm này chưa có chữ." : "Bài này chưa có từ vựng."}</p>;
  }
  const deckId = source.kind === "kanji" ? `kanji-${source.level}` : source.lessonId;
  const returnPath =
    source.kind === "kanji"
      ? source.path
      : `/vocabulary/${source.lessonId}?version=${source.versionId}`;

  if (canSchedule && ratedIds.size >= cards.length) {
    return (
      <section aria-labelledby="deck-done-title" className="form-card">
        <h2 id="deck-done-title">Xong bộ thẻ</h2>
        <p>
          Bạn đã ôn xong {cards.length} thẻ{source.kind === "kanji" ? "" : " của bài này"}. Reng đã
          lưu lịch ôn: thẻ nào đến hạn sẽ hiện ở Ôn tập.
        </p>
        <div className="button-row">
          <Link href="/review" className={buttonVariants()}>
            Ôn tập thẻ đến hạn
          </Link>
          <Button
            variant="outline"
            onClick={() => {
              setRatedIds(new Set());
              setIndex(0);
              setIsFlipped(false);
            }}
          >
            Xem lại từ đầu
          </Button>
          <Link href="/classes" className={buttonVariants({ variant: "ghost" })}>
            Về Lớp của tôi
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      className="flashcard-deck"
      data-kind={source.kind}
      aria-label={source.kind === "kanji" ? "Flashcard kanji" : "Flashcard từ vựng"}
    >
      <p className="question-meta">
        <span>
          Thẻ {(index % cards.length) + 1} / {cards.length}
        </span>
        <span>{revisions.get(card.vocab.id) ? "Đã có lịch ôn" : "Thẻ mới"}</span>
      </p>
      <progress
        className="review-progress"
        value={canSchedule ? ratedIds.size : index}
        max={cards.length}
        aria-hidden="true"
      />
      <VocabCardFace
        deckId={deckId}
        vocab={card.vocab}
        isFlipped={isFlipped}
        onFlip={() => setIsFlipped(true)}
      />
      {/* On a phone these stay at the bottom edge, so a tall card never pushes them off screen. */}
      <div ref={actionsRef} className="flashcard-actions" data-flipped={isFlipped}>
        {!isFlipped && (
          <Button className="full-width" onClick={() => setIsFlipped(true)}>
            Lật thẻ
          </Button>
        )}
        {isFlipped && canSchedule && <RatingButtons isDisabled={isSending} onRate={handleRate} />}
        {isFlipped && !canSchedule && (
          <p className="small muted">
            <Link href={signInPath(returnPath)}>Đăng nhập tài khoản học viên</Link> để Reng lưu lịch
            ôn cho bạn.
          </p>
        )}
        {message && (
          <p className="error-text" role="alert">
            {message}
          </p>
        )}
        <div className="question-nav-always">
          <Button variant="outline" onClick={() => handleMove(-1)}>
            Thẻ trước
          </Button>
          <Button variant="outline" onClick={() => handleMove(1)}>
            Thẻ sau
          </Button>
        </div>
      </div>
    </section>
  );
}
