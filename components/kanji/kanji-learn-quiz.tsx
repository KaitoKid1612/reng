"use client";

import { Check, X } from "lucide-react";
import { useEffect, useReducer, useRef } from "react";

import { playFeedbackSound } from "@/components/feedback-sound";
import { usePracticeKeys } from "@/components/practice-keys";
import { SoundToggle } from "@/components/sound-toggle";
import { Button } from "@/components/ui/button";
import { LEARN_QUESTION_PROMPTS, learnQuizReducer, startLearnQuiz } from "@/lib/kanji-learning";

import type { LearnQuestion, LearnQuestionKind } from "@/lib/kanji-learning";
import type { FormEvent } from "react";

interface KanjiLearnQuizProps {
  questions: LearnQuestion[];
  // Wrong answers of each character, once every question has been answered right.
  onFinish: (misses: Record<string, number>) => void;
}

interface QuizPromptProps {
  question: LearnQuestion;
}

export const OPTION_LANG: Record<LearnQuestionKind, string> = {
  meaning: "vi",
  reading: "ja",
  glyph: "ja",
};

export function QuizPrompt({ question }: QuizPromptProps) {
  if (question.kind === "glyph") {
    return (
      <div className="flashcard">
        <span className="kanji-quiz-name">{question.prompt}</span>
        <p>{question.hint}</p>
      </div>
    );
  }
  return (
    <div className="flashcard">
      <span className="flashcard-front" lang="ja">
        {question.prompt}
      </span>
      {question.hint && <p>{question.hint}</p>}
    </div>
  );
}

export function optionResult(question: LearnQuestion, picked: number | null, index: number) {
  if (picked === null) {
    return undefined;
  }
  if (index === question.answerIndex) {
    return "correct";
  }
  return picked === index ? "wrong" : undefined;
}

/**
 * The check after a batch: a tap answers at once, and a missed question comes back a few questions
 * later until it is answered right, so the batch ends with every character recalled once.
 */
export function KanjiLearnQuiz({ questions, onFinish }: KanjiLearnQuizProps) {
  const [state, dispatch] = useReducer(learnQuizReducer, questions, startLearnQuiz);
  const formRef = useRef<HTMLFormElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const question = state.queue[0];
  const hasAnswered = state.picked !== null;

  function handlePick(index: number) {
    if (!question || hasAnswered) {
      return;
    }
    playFeedbackSound(index === question.answerIndex ? "correct" : "wrong");
    dispatch({ type: "answer", index });
  }

  usePracticeKeys({
    optionCount: question && !hasAnswered ? question.options.length : 0,
    onPick: handlePick,
    formRef,
  });

  useEffect(() => {
    if (hasAnswered) {
      nextRef.current?.focus();
    }
  }, [hasAnswered]);

  if (!question) {
    return null;
  }

  const isCorrect = state.picked === question.answerIndex;

  function handleNext(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!hasAnswered) {
      return;
    }
    if (isCorrect && state.queue.length === 1) {
      onFinish(state.misses);
      return;
    }
    dispatch({ type: "next" });
  }

  const total = questions.length;
  const doneCount = total - state.queue.length + (hasAnswered && isCorrect ? 1 : 0);
  return (
    <div className="practice-session kanji-learn-quiz">
      <div className="practice-top">
        <p>Kiểm tra nhanh</p>
        <span className="practice-top-end">
          <span>Còn {state.queue.length - (hasAnswered && isCorrect ? 1 : 0)} câu</span>
          <SoundToggle />
        </span>
      </div>
      <progress value={doneCount} max={total} aria-label="Tiến độ bài kiểm tra" />
      <h2 className="practice-title">{LEARN_QUESTION_PROMPTS[question.kind]}</h2>
      <QuizPrompt question={question} />
      <form ref={formRef} onSubmit={handleNext} className="form-card">
        <div className="choice-list" role="group" aria-label="Các đáp án">
          {question.options.map((option, index) => {
            const result = optionResult(question, state.picked, index);
            return (
              <button
                type="button"
                className="choice-option kanji-quiz-option"
                key={`${question.id}:${option}`}
                data-result={result}
                data-kind={question.kind}
                aria-disabled={hasAnswered}
                onClick={() => handlePick(index)}
              >
                <span className="kanji-quiz-key" aria-hidden="true">
                  {index + 1}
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
        {hasAnswered && (
          <div
            className={`answer-feedback ${isCorrect ? "feedback-correct" : "feedback-wrong"}`}
            role="status"
          >
            {isCorrect ? (
              <Check size={20} aria-hidden="true" />
            ) : (
              <X size={20} aria-hidden="true" />
            )}
            <span>
              {isCorrect
                ? "Đúng rồi!"
                : `Chưa đúng: đáp án là ${question.options[question.answerIndex]}. Câu này sẽ hỏi lại sau.`}
            </span>
          </div>
        )}
        {hasAnswered && (
          <Button type="submit" ref={nextRef}>
            {isCorrect && state.queue.length === 1 ? "Xem kết quả" : "Câu tiếp"}
          </Button>
        )}
        <p className="practice-keys-hint small muted">
          Bàn phím: phím 1–4 để chọn, Enter để sang câu tiếp.
        </p>
      </form>
    </div>
  );
}
