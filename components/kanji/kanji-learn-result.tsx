"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { playFeedbackSound } from "@/components/feedback-sound";
import { REVIEW_FAILURES } from "@/components/review/review-request";
import { Button, buttonVariants } from "@/components/ui/button";
import { Celebration } from "@/components/ui/score-ring";
import { StudyStamp } from "@/components/ui/study-stamp";
import { signInPath } from "@/lib/auth-paths";

import type { ReviewResponse } from "@/components/review/review-request";
import type { KanjiLevel } from "@/lib/jlpt-kanji";

export interface LearnBatchEntry {
  kanji: string;
  // "THỔ – đất", shown in the batch overview and the result.
  label: string;
}

/** How much of the level, group or radical the learner knew before this batch. */
export interface LearnProgress {
  learnedCount: number;
  totalCount: number;
  // What is counted, e.g. "chữ N5" or "chữ của nhóm Cơ thể".
  unit: string;
}

export type LearnSaveStatus = "idle" | "saving" | "saved" | Exclude<ReviewResponse["status"], "ok">;

interface SavedProgressProps {
  progress: LearnProgress;
  batchSize: number;
  saveStatus: LearnSaveStatus;
}

// The count moves once the batch is on the learner's record, and with it today's stamp.
function SavedProgress({ progress, batchSize, saveStatus }: SavedProgressProps) {
  const isSaved = saveStatus === "saved";
  const learnedCount = progress.learnedCount + (isSaved ? batchSize : 0);
  return (
    <>
      <p className="kanji-learn-total">
        Đã học{" "}
        <strong>
          {learnedCount}/{progress.totalCount}
        </strong>{" "}
        {progress.unit}
      </p>
      <span className="score-meter" aria-hidden="true">
        <span style={{ width: `${(learnedCount / progress.totalCount) * 100}%` }} />
      </span>
      <p className="small" role="status">
        {saveStatus === "saving" && "Đang lưu lịch ôn…"}
        {isSaved && "Hôm nay đã có dấu. Các chữ này sẽ quay lại ở Ôn tập khi đến hạn."}
        {saveStatus !== "idle" &&
          saveStatus !== "saving" &&
          saveStatus !== "saved" &&
          REVIEW_FAILURES[saveStatus]}
      </p>
    </>
  );
}

function describeRecall(perfectCount: number, batchSize: number) {
  if (perfectCount === batchSize) {
    return "Bạn trả lời đúng hết ngay lần đầu.";
  }
  return perfectCount > 0
    ? `${perfectCount}/${batchSize} chữ đúng ngay lần đầu; chữ còn lại đã được hỏi lại đến khi đúng.`
    : `Cả ${batchSize} chữ đã được hỏi lại đến khi bạn trả lời đúng.`;
}

interface KanjiLearnResultProps {
  level: KanjiLevel;
  batch: LearnBatchEntry[];
  // How many times each character was answered wrong before it was right.
  misses: Record<string, number>;
  progress: LearnProgress;
  canSchedule: boolean;
  saveStatus: LearnSaveStatus;
  onSaveAgain: () => void;
  // The next batch, or null after the last character of the level or group.
  nextHref: string | null;
  listHref: string;
}

/** The end of a batch: the day's stamp, how far the level has come and what needs another look. */
export function KanjiLearnResult({
  level,
  batch,
  misses,
  progress,
  canSchedule,
  saveStatus,
  onSaveAgain,
  nextHref,
  listHref,
}: KanjiLearnResultProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  // The quiz's buttons are gone once it ends, so focus moves to the result instead of the page top.
  useEffect(() => {
    titleRef.current?.focus();
    playFeedbackSound("complete");
  }, []);

  const perfectCount = batch.filter((entry) => !misses[entry.kanji]).length;
  const hasSaveFailed = saveStatus !== "idle" && saveStatus !== "saving" && saveStatus !== "saved";
  return (
    <>
      <div className="form-card kanji-learn-reward">
        {perfectCount === batch.length && <Celebration />}
        <div className="kanji-learn-reward-text">
          <h2 ref={titleRef} tabIndex={-1}>
            Xong lượt {batch.length} chữ
          </h2>
          <p>{describeRecall(perfectCount, batch.length)}</p>
          {canSchedule ? (
            <SavedProgress progress={progress} batchSize={batch.length} saveStatus={saveStatus} />
          ) : (
            <p>
              <Link href={signInPath(`/jlpt-kanji/${level}/learn`)}>Đăng nhập</Link> để Reng nhớ chữ
              bạn đã học và hẹn ngày ôn lại.
            </p>
          )}
        </div>
        {/* Its place is held from the start, so nothing moves when the stamp comes down. */}
        {canSchedule && (
          <div className="kanji-learn-stamp">{saveStatus === "saved" && <StudyStamp />}</div>
        )}
      </div>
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
      <div className="button-row">
        {hasSaveFailed && <Button onClick={onSaveAgain}>Lưu lại</Button>}
        {nextHref && (
          <Link
            href={nextHref}
            className={buttonVariants({ variant: hasSaveFailed ? "outline" : "default" })}
          >
            Học 5 chữ tiếp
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
    </>
  );
}
