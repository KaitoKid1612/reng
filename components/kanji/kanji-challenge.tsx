"use client";

import "@fontsource/klee-one/400.css";

import { Check, Flame, Timer, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { playFeedbackSound } from "@/components/feedback-sound";
import { KanjiChallengeResult } from "@/components/kanji/kanji-challenge-result";
import { KanjiChallengeStart } from "@/components/kanji/kanji-challenge-start";
import { OPTION_LANG, optionResult, QuizPrompt } from "@/components/kanji/kanji-learn-quiz";
import { saveChallengeBest, useChallengeBest } from "@/components/kanji/use-challenge-best";
import { usePracticeKeys } from "@/components/practice-keys";
import { recordPracticeAnswer } from "@/components/progress/practice-tally";
import { SoundToggle } from "@/components/sound-toggle";
import {
  applyAnswer,
  CHALLENGE_SECONDS,
  COMBO_FOR_DOUBLE,
  EMPTY_SCORE,
  UNTIMED_QUESTIONS,
} from "@/lib/kanji-challenge";
import { LEARN_QUESTION_PROMPTS } from "@/lib/kanji-learning";

import type { ChallengeCharacter } from "@/components/kanji/kanji-challenge-result";
import type { ChallengeMode, ChallengeScore } from "@/lib/kanji-challenge";
import type { LearnQuestion } from "@/lib/kanji-learning";

interface KanjiChallengeProps {
  questions: LearnQuestion[];
  // The characters asked, for the list of missed ones at the end.
  characters: Record<string, ChallengeCharacter>;
  bestKey: string;
  learnHref: string;
}

type Phase = "ready" | "playing" | "over";

// How long an answer stays on screen before the next question: a right one briefly, a wrong one
// long enough to read the right option.
const RIGHT_PAUSE_MS = 250;
const WRONG_PAUSE_MS = 1100;
const TICK_MS = 100;

/**
 * A minute of quick questions on a level's kanji: their meaning, a word's reading, the character
 * from its name. Right answers add a point and two seconds (two points from five in a row), wrong
 * ones take three seconds. The best timed score is kept in the browser. Without the clock it asks
 * twenty questions.
 */
export function KanjiChallenge({ questions, characters, bestKey, learnHref }: KanjiChallengeProps) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [mode, setMode] = useState<ChallengeMode>("timed");
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState<ChallengeScore>(EMPTY_SCORE);
  const [now, setNow] = useState(0);
  const [deadline, setDeadline] = useState(0);
  const [timeChange, setTimeChange] = useState<{ seconds: number; id: number } | null>(null);
  const best = useChallengeBest(bestKey);
  // The record this game is measured against, taken when it starts.
  const [previousBest, setPreviousBest] = useState(0);
  const gameRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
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
        saveChallengeBest(bestKey, score.points);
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

  // The game takes the place of the start panel; on a phone it begins at the top of the window, so
  // the four answers are on screen while the clock runs.
  useEffect(() => {
    if (phase === "playing") {
      gameRef.current?.scrollIntoView({ block: "start" });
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

  function start(nextMode: ChallengeMode) {
    const startedAt = Date.now();
    setMode(nextMode);
    setPreviousBest(best);
    setNow(startedAt);
    setDeadline(startedAt + CHALLENGE_SECONDS * 1000);
    setIndex(0);
    setPicked(null);
    setScore(EMPTY_SCORE);
    setTimeChange(null);
    setPhase("playing");
  }

  function handlePick(option: number) {
    if (phase !== "playing" || !question || picked !== null) {
      return;
    }
    const isRight = option === question.answerIndex;
    recordPracticeAnswer(isRight);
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
    return <KanjiChallengeStart best={best} onStart={start} />;
  }

  if (phase === "over" || !question) {
    return (
      <KanjiChallengeResult
        title={isTimed ? "Hết giờ!" : `Xong ${total} câu`}
        score={score}
        previousBest={isTimed ? previousBest : null}
        characters={characters}
        learnHref={learnHref}
      />
    );
  }

  const isDouble = score.combo >= COMBO_FOR_DOUBLE;
  return (
    <div className="practice-session kanji-challenge" ref={gameRef}>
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
      </form>
    </div>
  );
}
