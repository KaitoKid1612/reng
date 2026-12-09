"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { KanjiLearnQuiz } from "@/components/kanji/kanji-learn-quiz";
import { REVIEW_FAILURES, sendReview } from "@/components/review/review-request";
import { Button, buttonVariants } from "@/components/ui/button";
import { signInPath } from "@/lib/auth-paths";
import { learnedRating } from "@/lib/kanji-learning";

import type { ReviewResponse } from "@/components/review/review-request";
import type { KanjiLevel } from "@/lib/jlpt-kanji";
import type { LearnQuestion } from "@/lib/kanji-learning";
import type { ReactNode } from "react";

export interface LearnBatchEntry {
  kanji: string;
  // "THỔ – đất", shown in the batch overview and the result.
  label: string;
}

interface KanjiLearnSessionProps {
  level: KanjiLevel;
  batch: LearnBatchEntry[];
  // One study screen per character of the batch, in the same order, drawn on the server.
  studyViews: ReactNode[];
  questions: LearnQuestion[];
  canSchedule: boolean;
  // The next batch, or null after the last character of the level or group.
  nextHref: string | null;
  listHref: string;
}

type Phase = { name: "study"; index: number } | { name: "quiz" } | { name: "done" };

type SaveStatus = "idle" | "saving" | "saved" | Exclude<ReviewResponse["status"], "ok">;

// A card scheduled meanwhile (another tab, the flashcards) already counts as learned.
function isSaved(response: ReviewResponse) {
  return (
    response.status === "ok" || response.status === "conflict" || response.status === "not_due"
  );
}

/**
 * A batch of new characters: one study screen each, a quick quiz, then the result. A signed-in
 * learner's characters get their first review rating from the quiz, which starts their schedule
 * in Ôn tập; a guest learns the same way without a schedule.
 */
export function KanjiLearnSession({
  level,
  batch,
  studyViews,
  questions,
  canSchedule,
  nextHref,
  listHref,
}: KanjiLearnSessionProps) {
  const [phase, setPhase] = useState<Phase>({ name: "study", index: 0 });
  const [misses, setMisses] = useState<Record<string, number>>({});
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const savedRef = useRef(new Set<string>());
  // One request ID per character, reused on retry so a lost response is never counted twice.
  const requestIds = useRef(new Map<string, string>());
  const topRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);

  // The quiz's buttons are gone once it ends, so focus moves to the result instead of the page top.
  useEffect(() => {
    if (phase.name === "done") {
      resultRef.current?.focus();
    }
  }, [phase.name]);

  function moveTo(next: Phase) {
    setPhase(next);
    topRef.current?.scrollIntoView({ block: "start" });
  }

  async function saveSchedule(result: Record<string, number>) {
    setSaveStatus("saving");
    for (const entry of batch) {
      if (savedRef.current.has(entry.kanji)) {
        continue;
      }
      const requestId = requestIds.current.get(entry.kanji) ?? crypto.randomUUID();
      requestIds.current.set(entry.kanji, requestId);
      const response = await sendReview(requestId, {
        kind: "kanji",
        level,
        kanji: entry.kanji,
        rating: learnedRating(result[entry.kanji] ?? 0),
        revision: null,
      });
      if (!isSaved(response)) {
        setSaveStatus(response.status === "ok" ? "failed" : response.status);
        return;
      }
      savedRef.current.add(entry.kanji);
    }
    setSaveStatus("saved");
  }

  function handleFinish(result: Record<string, number>) {
    setMisses(result);
    moveTo({ name: "done" });
    if (canSchedule) {
      void saveSchedule(result);
    }
  }

  if (phase.name === "study") {
    const entry = batch[phase.index];
    const isLast = phase.index === batch.length - 1;
    return (
      <div className="kanji-learn" ref={topRef}>
        <ol className="kanji-learn-steps" aria-label="Các chữ của lượt này">
          {batch.map((item, index) => (
            <li key={item.kanji} aria-current={index === phase.index ? "step" : undefined}>
              <button
                type="button"
                lang="ja"
                aria-label={`Chữ ${index + 1}: ${item.kanji}, ${item.label}`}
                onClick={() => moveTo({ name: "study", index })}
              >
                {item.kanji}
              </button>
            </li>
          ))}
          <li>
            <span className="kanji-learn-step-quiz">Kiểm tra</span>
          </li>
        </ol>
        <p className="small muted">
          Chữ {phase.index + 1} / {batch.length}: xem nét viết, đọc mẹo nhớ, nghe từ ví dụ rồi thử
          viết.
        </p>
        <div key={entry.kanji}>{studyViews[phase.index]}</div>
        <div className="kanji-learn-nav">
          {phase.index > 0 && (
            <Button
              variant="outline"
              onClick={() => moveTo({ name: "study", index: phase.index - 1 })}
            >
              Chữ trước
            </Button>
          )}
          <Button
            onClick={() =>
              moveTo(isLast ? { name: "quiz" } : { name: "study", index: phase.index + 1 })
            }
          >
            {isLast ? "Làm bài kiểm tra" : "Chữ tiếp"}
          </Button>
        </div>
      </div>
    );
  }

  if (phase.name === "quiz") {
    return (
      <div className="kanji-learn" ref={topRef}>
        <KanjiLearnQuiz questions={questions} onFinish={handleFinish} />
      </div>
    );
  }

  const perfect = batch.filter((entry) => !misses[entry.kanji]).length;
  return (
    <div className="kanji-learn practice-result" ref={topRef}>
      <h2 ref={resultRef} tabIndex={-1}>
        Xong lượt {batch.length} chữ
      </h2>
      <p>
        {perfect === batch.length
          ? "Bạn trả lời đúng hết ngay lần đầu."
          : `${perfect}/${batch.length} chữ đúng ngay lần đầu; chữ còn lại đã được hỏi lại đến khi đúng.`}
      </p>
      <ul className="kanji-learn-result">
        {batch.map((entry) => {
          const count = misses[entry.kanji] ?? 0;
          return (
            <li key={entry.kanji} data-result={count ? "missed" : "correct"}>
              <span lang="ja" className="kanji-learn-result-glyph">
                {entry.kanji}
              </span>
              <span>{entry.label}</span>
              <span className="small muted">{count ? `sai ${count} lần` : "đúng ngay"}</span>
            </li>
          );
        })}
      </ul>
      {canSchedule ? (
        <p role="status">
          {saveStatus === "saving" && "Đang lưu lịch ôn…"}
          {saveStatus === "saved" &&
            "Đã lưu: các chữ này sẽ xuất hiện ở Ôn tập khi đến hạn, chữ sai nhiều sẽ quay lại sớm hơn."}
          {saveStatus !== "idle" &&
            saveStatus !== "saving" &&
            saveStatus !== "saved" &&
            REVIEW_FAILURES[saveStatus]}
        </p>
      ) : (
        <p>
          <Link href={signInPath(`/jlpt-kanji/${level}/learn`)}>Đăng nhập</Link> để Reng nhớ chữ bạn
          đã học và hẹn ngày ôn lại.
        </p>
      )}
      <div className="button-row">
        {nextHref && (
          <Link href={nextHref} className={buttonVariants()}>
            Học 5 chữ tiếp
          </Link>
        )}
        {canSchedule &&
          saveStatus !== "idle" &&
          saveStatus !== "saving" &&
          saveStatus !== "saved" && (
            <Button variant="outline" onClick={() => void saveSchedule(misses)}>
              Lưu lại
            </Button>
          )}
        {canSchedule && (
          <Link href="/review" className={buttonVariants({ variant: "outline" })}>
            Ôn tập
          </Link>
        )}
        <Link
          href={`/jlpt-kanji/${level}/build`}
          className={buttonVariants({ variant: "outline" })}
        >
          Chơi ghép chữ
        </Link>
        <Link
          href={`/jlpt-kanji/${level}/challenge`}
          className={buttonVariants({ variant: "outline" })}
        >
          Thử thách 60 giây
        </Link>
        <Link href={listHref} className={buttonVariants({ variant: "outline" })}>
          Về danh sách chữ
        </Link>
      </div>
    </div>
  );
}
