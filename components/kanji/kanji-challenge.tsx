"use client";

import { Check, Flame, Timer, Trophy, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { playFeedbackSound } from "@/components/feedback-sound";
import { OPTION_LANG, optionResult, QuizPrompt } from "@/components/kanji/kanji-learn-quiz";
import { usePracticeKeys } from "@/components/practice-keys";
import { SoundToggle } from "@/components/sound-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  applyAnswer,
  CHALLENGE_SECONDS,
  COMBO_FOR_DOUBLE,
  EMPTY_SCORE,
  TIME_BONUS_SECONDS,
  TIME_PENALTY_SECONDS,
  UNTIMED_QUESTIONS,
} from "@/lib/kanji-challenge";
import { LEARN_QUESTION_PROMPTS } from "@/lib/kanji-learning";

import type { ChallengeMode, ChallengeScore } from "@/lib/kanji-challenge";
import type { LearnQuestion } from "@/lib/kanji-learning";

interface KanjiChallengeProps {
  questions: LearnQuestion[];
  // The meaning of each character asked, for the list of missed ones at the end.
  labels: Record<string, string>;
  bestKey: string;
  learnHref: string;
}

type Phase = "ready" | "playing" | "over";

// How long an answer stays on screen before the next question: a right one briefly, a wrong one
// long enough to read the right option.
const RIGHT_PAUSE_MS = 250;
const WRONG_PAUSE_MS = 1100;
const TICK_MS = 100;

// The best timed score of a level, kept in the browser; a save tells every reader on the page.
const BEST_CHANGE_EVENT = "reng-kanji-challenge-best";

function readBest(key: string) {
  try {
    const value = Number(window.localStorage.getItem(key));
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

function saveBest(key: string, value: number) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // A browser that keeps nothing (private mode) only loses the record.
  }
  window.dispatchEvent(new Event(BEST_CHANGE_EVENT));
}

function subscribeBest(onChange: () => void) {
  window.addEventListener(BEST_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(BEST_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/**
 * A minute of quick questions on a level's kanji: their meaning, a word's reading, the character
 * from its name. Right answers add a point and two seconds (two points from five in a row), wrong
 * ones take three seconds. The best timed score is kept in the browser. Without the clock it asks
 * twenty questions.
 */
export function KanjiChallenge({ questions, labels, bestKey, learnHref }: KanjiChallengeProps) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("ready");
  const [mode, setMode] = useState<ChallengeMode>("timed");
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState<ChallengeScore>(EMPTY_SCORE);
  const [now, setNow] = useState(0);
  const [deadline, setDeadline] = useState(0);
  const [timeChange, setTimeChange] = useState<{ seconds: number; id: number } | null>(null);
  const best = useSyncExternalStore(
    subscribeBest,
    () => readBest(bestKey),
    () => 0,
  );
  const [isRecord, setIsRecord] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const question = questions[index];
  const isTimed = mode === "timed";
  const secondsLeft = Math.max(0, Math.ceil((deadline - now) / 1000));
  const total = isTimed ? questions.length : Math.min(UNTIMED_QUESTIONS, questions.length);

  // Ends the game with the latest score; a ref, so the clock and the pause call the current one.
  const finishRef = useRef(() => {});
  useEffect(() => {
    finishRef.current = () => {
      setPhase("over");
      playFeedbackSound("complete");
      if (isTimed && score.points > best) {
        setIsRecord(best > 0);
        saveBest(bestKey, score.points);
      }
    };
  });

  // The clock: ticks while a timed game is on and ends it at zero.
  useEffect(() => {
    if (phase !== "playing" || !isTimed) {
      return;
    }
    const timer = window.setInterval(() => setNow(Date.now()), TICK_MS);
    return () => window.clearInterval(timer);
  }, [phase, isTimed]);

  const isOutOfTime = phase === "playing" && isTimed && now >= deadline;
  useEffect(() => {
    if (isOutOfTime) {
      finishRef.current();
    }
  }, [isOutOfTime]);

  useEffect(() => {
    if (phase === "over") {
      titleRef.current?.focus();
    }
  }, [phase]);

  // After an answer, the next question (or the end) follows on its own. Only a new answer starts
  // the pause, so the clock's ticks do not restart it.
  const isRightPick = picked !== null && picked === question?.answerIndex;
  const isLastQuestion = index + 1 >= total;
  useEffect(() => {
    if (phase !== "playing" || picked === null) {
      return;
    }
    const timer = window.setTimeout(
      () => {
        if (isLastQuestion) {
          finishRef.current();
          return;
        }
        setIndex((current) => current + 1);
        setPicked(null);
      },
      isRightPick ? RIGHT_PAUSE_MS : WRONG_PAUSE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [phase, picked, isRightPick, isLastQuestion]);

  function start() {
    const startedAt = Date.now();
    setNow(startedAt);
    setDeadline(startedAt + CHALLENGE_SECONDS * 1000);
    setIndex(0);
    setPicked(null);
    setScore(EMPTY_SCORE);
    setTimeChange(null);
    setIsRecord(false);
    setPhase("playing");
  }

  function handlePick(option: number) {
    if (phase !== "playing" || !question || picked !== null) {
      return;
    }
    const isRight = option === question.answerIndex;
    playFeedbackSound(isRight ? "correct" : "wrong");
    setPicked(option);
    const result = applyAnswer(score, question.kanji, isRight);
    setScore(result.score);
    if (isTimed) {
      setDeadline((current) => current + result.seconds * 1000);
      setTimeChange({ seconds: result.seconds, id: index });
    }
  }

  usePracticeKeys({
    optionCount: phase === "playing" && question && picked === null ? question.options.length : 0,
    onPick: handlePick,
    formRef,
  });

  if (phase === "ready") {
    return (
      <section className="form-card kanji-challenge-ready" aria-labelledby="challenge-rules">
        <h2 id="challenge-rules">Luật chơi</h2>
        <ul>
          <li>
            Trả lời thật nhanh: nghĩa của chữ, cách đọc của từ, chọn đúng chữ theo âm Hán Việt.
          </li>
          <li>
            Đúng: +1 điểm, +{TIME_BONUS_SECONDS} giây. Đúng liền {COMBO_FOR_DOUBLE} câu trở lên: mỗi
            câu ×2 điểm.
          </li>
          <li>Sai: −{TIME_PENALTY_SECONDS} giây, mất chuỗi.</li>
        </ul>
        <fieldset className="kanji-challenge-modes">
          <legend>Thời gian</legend>
          <label className="choice-label">
            <input
              type="radio"
              name="challenge-mode"
              checked={mode === "timed"}
              onChange={() => setMode("timed")}
            />
            {CHALLENGE_SECONDS} giây, tính kỷ lục
          </label>
          <label className="choice-label">
            <input
              type="radio"
              name="challenge-mode"
              checked={mode === "untimed"}
              onChange={() => setMode("untimed")}
            />
            Không tính giờ, {UNTIMED_QUESTIONS} câu
          </label>
        </fieldset>
        {best > 0 && (
          <p className="kanji-challenge-best">
            <Trophy size={18} aria-hidden="true" /> Kỷ lục của bạn: {best} điểm
          </p>
        )}
        <Button onClick={start}>Bắt đầu</Button>
      </section>
    );
  }

  if (phase === "over" || !question) {
    return (
      <section className="form-card kanji-challenge-over" aria-labelledby="challenge-over-title">
        <h2 id="challenge-over-title" ref={titleRef} tabIndex={-1}>
          {isTimed ? "Hết giờ!" : `Xong ${total} câu`}
        </h2>
        <p className="kanji-challenge-points">
          <strong>{score.points}</strong> điểm
        </p>
        {isRecord && (
          <p className="kanji-challenge-record">
            <Trophy size={20} aria-hidden="true" /> Kỷ lục mới!
          </p>
        )}
        <p>
          Đúng {score.right} câu, sai {score.wrong} câu, chuỗi dài nhất {score.bestCombo}.
          {isTimed && best > 0 ? ` Kỷ lục: ${best} điểm.` : ""}
        </p>
        {score.missed.length > 0 && (
          <>
            <h3>Chữ cần ôn lại</h3>
            <ul className="kanji-challenge-missed">
              {score.missed.map((kanji) => (
                <li key={kanji}>
                  <span lang="ja">{kanji}</span> {labels[kanji]}
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="button-row">
          <Button onClick={() => router.refresh()}>Chơi lại</Button>
          <Link href={learnHref} className={buttonVariants({ variant: "outline" })}>
            Học chữ mới
          </Link>
        </div>
      </section>
    );
  }

  const isDouble = score.combo >= COMBO_FOR_DOUBLE;
  return (
    <div className="practice-session kanji-challenge">
      <div className="kanji-challenge-bar">
        <span className="kanji-challenge-score">
          <strong>{score.points}</strong> điểm
        </span>
        <span className="kanji-challenge-combo" data-double={isDouble}>
          <Flame size={18} aria-hidden="true" />
          Chuỗi {score.combo}
          {isDouble && <span className="kanji-challenge-double">×2</span>}
        </span>
        {isTimed ? (
          <span className="kanji-challenge-clock" data-low={secondsLeft <= 10}>
            <Timer size={18} aria-hidden="true" />
            {secondsLeft} giây
            {timeChange && (
              <span
                key={timeChange.id}
                className="kanji-challenge-change"
                data-tone={timeChange.seconds > 0 ? "plus" : "minus"}
                data-change={timeChange.seconds > 0 ? `+${timeChange.seconds}` : timeChange.seconds}
                aria-hidden="true"
              />
            )}
          </span>
        ) : (
          <span>
            Câu {index + 1}/{total}
          </span>
        )}
        <SoundToggle />
      </div>
      {isTimed ? (
        <progress
          className="kanji-challenge-time"
          value={Math.min(secondsLeft, CHALLENGE_SECONDS)}
          max={CHALLENGE_SECONDS}
          aria-label="Thời gian còn lại"
        />
      ) : (
        <progress value={index} max={total} aria-label="Tiến độ" />
      )}
      <h2 className="practice-title">{LEARN_QUESTION_PROMPTS[question.kind]}</h2>
      <QuizPrompt question={question} />
      <form ref={formRef} onSubmit={(event) => event.preventDefault()} className="form-card">
        <div className="choice-list" role="group" aria-label="Các đáp án">
          {question.options.map((option, optionIndex) => {
            const result = optionResult(question, picked, optionIndex);
            return (
              <button
                type="button"
                className="choice-option kanji-quiz-option"
                key={`${index}:${option}`}
                data-result={result}
                data-kind={question.kind}
                aria-disabled={picked !== null}
                onClick={() => handlePick(optionIndex)}
              >
                <span className="kanji-quiz-key" aria-hidden="true">
                  {optionIndex + 1}
                </span>
                <span lang={OPTION_LANG[question.kind]}>{option}</span>
                {result === "correct" && (
                  <>
                    <Check className="choice-mark" size={22} aria-hidden="true" />
                    <span className="visually-hidden">, đáp án đúng</span>
                  </>
                )}
                {result === "wrong" && (
                  <>
                    <X className="choice-mark" size={22} aria-hidden="true" />
                    <span className="visually-hidden">, bạn chọn, chưa đúng</span>
                  </>
                )}
              </button>
            );
          })}
        </div>
        <p className="visually-hidden" role="status">
          {picked !== null && (isRightPick ? "Đúng" : "Chưa đúng")}
        </p>
        <p className="practice-keys-hint small muted">Bàn phím: phím 1–4 để chọn.</p>
      </form>
    </div>
  );
}
