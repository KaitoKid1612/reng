"use client";

import "@fontsource/klee-one/400.css";

import { useRef, useState } from "react";

import { KanjiLearnQuiz } from "@/components/kanji/kanji-learn-quiz";
import { KanjiLearnResult } from "@/components/kanji/kanji-learn-result";
import { sendReview } from "@/components/review/review-request";
import { Button } from "@/components/ui/button";
import { learnedRating } from "@/lib/kanji-learning";

import type {
  LearnBatchEntry,
  LearnProgress,
  LearnSaveStatus,
} from "@/components/kanji/kanji-learn-result";
import type { ReviewResponse } from "@/components/review/review-request";
import type { KanjiLevel } from "@/lib/jlpt-kanji";
import type { LearnQuestion } from "@/lib/kanji-learning";
import type { ReactNode } from "react";

interface KanjiLearnSessionProps {
  level: KanjiLevel;
  batch: LearnBatchEntry[];
  // One study screen per character of the batch, in the same order, drawn on the server.
  studyViews: ReactNode[];
  questions: LearnQuestion[];
  canSchedule: boolean;
  progress: LearnProgress;
  // The next batch, or null after the last character of the level or group.
  nextHref: string | null;
  listHref: string;
}

type Phase = { name: "study"; index: number } | { name: "quiz" } | { name: "done" };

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
  progress,
  nextHref,
  listHref,
}: KanjiLearnSessionProps) {
  const [phase, setPhase] = useState<Phase>({ name: "study", index: 0 });
  const [misses, setMisses] = useState<Record<string, number>>({});
  const [saveStatus, setSaveStatus] = useState<LearnSaveStatus>("idle");
  const savedRef = useRef(new Set<string>());
  // One request ID per character, reused on retry so a lost response is never counted twice.
  const requestIds = useRef(new Map<string, string>());
  const topRef = useRef<HTMLDivElement>(null);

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
          Chữ {phase.index + 1} / {batch.length}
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

  return (
    <div className="kanji-learn practice-result kanji-learn-done" ref={topRef}>
      <KanjiLearnResult
        level={level}
        batch={batch}
        misses={misses}
        progress={progress}
        canSchedule={canSchedule}
        saveStatus={saveStatus}
        onSaveAgain={() => void saveSchedule(misses)}
        nextHref={nextHref}
        listHref={listHref}
      />
    </div>
  );
}
