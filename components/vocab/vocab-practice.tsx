"use client";

import { Check, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { playFeedbackSound } from "@/components/feedback-sound";
import { usePracticeKeys } from "@/components/practice-keys";
import { SoundToggle } from "@/components/sound-toggle";
import { Button } from "@/components/ui/button";
import { PracticeScore } from "@/components/ui/score-ring";
import { paperWording, withWord } from "@/lib/jlpt-vocab";
import { countPracticeStreak } from "@/lib/practice-streak";
import {
  createVocabSession,
  VOCAB_EXAM_KINDS,
  VOCAB_KIND_LABELS,
  VOCAB_KINDS,
} from "@/lib/vocab-practice";

import type { JlptVocab, VocabLevel } from "@/lib/jlpt-vocab";
import type { VocabKind, VocabQuestion } from "@/lib/vocab-practice";
import type { FormEvent } from "react";

interface VocabPracticeProps {
  level: VocabLevel;
  items: JlptVocab[];
  // Wrong options for meanings and synonyms may come from the whole level, not only the group.
  pool: JlptVocab[];
}

interface Answer {
  question: VocabQuestion;
  // -1: the learner pressed "Không biết".
  choice: number;
}

interface ExplanationProps {
  item: JlptVocab;
}

type PracticeMode = "exam" | "custom";

const TITLES: Record<VocabKind, string> = {
  reading: "Chữ Hán này đọc thế nào?",
  fill: "Chọn từ điền vào （　　）",
  similar: "Từ hoặc cụm nào gần nghĩa nhất?",
  meaning: "Từ này nghĩa là gì?",
  word: "Từ tiếng Nhật nào có nghĩa này?",
};

// The part of the paper's vocabulary section a kind comes from; the memory drills have none.
const MONDAI: Partial<Record<VocabKind, string>> = {
  reading: "もんだい1",
  fill: "もんだい3",
  similar: "もんだい4",
};

function optionLang(kind: VocabKind) {
  return kind === "meaning" ? "vi" : "ja";
}

function promptLang(kind: VocabKind) {
  return kind === "word" ? "vi" : "ja";
}

function resultOf(question: VocabQuestion, chosen: number, index: number) {
  if (index === question.answerIndex) {
    return "correct";
  }
  return chosen === index ? "wrong" : undefined;
}

// What the learner sees after checking: the sentence with the word in place, its translation and
// the word itself, so a wrong pick is corrected with the whole context.
function Explanation({ item }: ExplanationProps) {
  return (
    <span>
      <span lang="ja">{withWord(item.example.ja)}</span> {item.example.vi}{" "}
      <span lang="ja">
        {item.word}（{item.reading}）
      </span>
      : {item.meaning}.
    </span>
  );
}

export function VocabPractice({ level, items, pool }: VocabPracticeProps) {
  const [mode, setMode] = useState<PracticeMode>("exam");
  const [kinds, setKinds] = useState<VocabKind[]>([...VOCAB_EXAM_KINDS]);
  const canStart = mode === "exam" || kinds.length > 0;
  const [questionCount, setQuestionCount] = useState(items.length > 10 ? "10" : "all");
  const [questions, setQuestions] = useState<VocabQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [isChecked, setIsChecked] = useState(false);
  const [inputError, setInputError] = useState("");
  const [isDone, setIsDone] = useState(false);
  const sessionRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const isAnswering = questions.length > 0 && !isDone && !isChecked;
  // On a computer: 1–4 pick an option and Enter checks; after checking, focus waits on "next".
  usePracticeKeys({
    optionCount: isAnswering ? (questions[index]?.options.length ?? 0) : 0,
    onPick: setChosen,
    formRef,
  });
  useEffect(() => {
    if (isChecked) {
      submitRef.current?.focus();
    }
  }, [isChecked]);
  // A new session brings the question to the top of the window (see the kanji practice).
  useEffect(() => {
    if (questions.length && index === 0 && !isChecked && !isDone) {
      sessionRef.current?.scrollIntoView({ block: "start" });
      // "Bắt đầu luyện" is gone with the setup form, so focus goes to the first answer field.
      sessionRef.current
        ?.querySelector<HTMLElement>("input:not([disabled]), textarea")
        ?.focus({ preventScroll: true });
    }
  }, [questions, index, isChecked, isDone]);

  function start(next: VocabQuestion[]) {
    setQuestions(next);
    setIndex(0);
    setAnswers([]);
    setChosen(null);
    setIsChecked(false);
    setInputError("");
    setIsDone(false);
  }

  function handleStart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const count = questionCount === "all" ? items.length : Number(questionCount);
    start(createVocabSession(items, mode === "exam" ? "exam" : kinds, count, pool));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = questions[index];
    if (!question) {
      return;
    }
    if (isChecked) {
      setChosen(null);
      setIsChecked(false);
      if (index + 1 === questions.length) {
        setIsDone(true);
      } else {
        setIndex(index + 1);
      }
      return;
    }
    if (chosen === null) {
      setInputError("Bạn chọn một đáp án trước nhé.");
      return;
    }
    setInputError("");
    playFeedbackSound(chosen === question.answerIndex ? "correct" : "wrong");
    setAnswers([...answers, { question, choice: chosen }]);
    setIsChecked(true);
  }

  // The right option is shown and the word counts as a mistake to practise again.
  function handleGiveUp() {
    const question = questions[index];
    if (!question || isChecked) {
      return;
    }
    setChosen(null);
    setInputError("");
    setAnswers([...answers, { question, choice: -1 }]);
    setIsChecked(true);
  }

  if (!questions.length) {
    return (
      <form className="practice-setup" onSubmit={handleStart}>
        <fieldset>
          <legend>Cách luyện</legend>
          <div className="group-options vocab-mode-options">
            <label className="choice-label">
              <input
                type="radio"
                name="vocab-mode"
                checked={mode === "exam"}
                onChange={() => setMode("exam")}
              />
              Như đề JLPT: đọc chữ Hán, điền từ, từ gần nghĩa, theo tỉ lệ và thứ tự của đề
            </label>
            <label className="choice-label">
              <input
                type="radio"
                name="vocab-mode"
                checked={mode === "custom"}
                onChange={() => setMode("custom")}
              />
              Tự chọn dạng câu
            </label>
          </div>
        </fieldset>
        <fieldset hidden={mode !== "custom"}>
          <legend>Dạng câu</legend>
          <div className="group-options">
            {VOCAB_KINDS.map((kind) => (
              <label className="choice-label" key={kind}>
                <input
                  type="checkbox"
                  checked={kinds.includes(kind)}
                  onChange={(event) =>
                    setKinds((current) =>
                      event.target.checked
                        ? [...current, kind]
                        : current.filter((selected) => selected !== kind),
                    )
                  }
                />
                {paperWording(level, VOCAB_KIND_LABELS[kind])}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="field">
          <label htmlFor="vocab-count">Số câu mỗi phiên</label>
          <select
            id="vocab-count"
            value={questionCount}
            onChange={(event) => setQuestionCount(event.target.value)}
          >
            {[10, 20]
              .filter((size) => size < items.length)
              .map((size) => (
                <option key={size} value={size}>
                  {size} câu
                </option>
              ))}
            <option value="all">Tất cả {items.length} từ</option>
          </select>
        </div>
        {!canStart && <p className="small muted">Chọn ít nhất một dạng câu để bắt đầu.</p>}
        <Button type="submit" disabled={!canStart}>
          Bắt đầu luyện
        </Button>
      </form>
    );
  }

  if (isDone) {
    const mistakes = answers.filter((answer) => answer.choice !== answer.question.answerIndex);
    return (
      <div className="practice-result">
        <h2>Bạn đã hoàn thành phiên luyện</h2>
        <PracticeScore
          correctCount={answers.length - mistakes.length}
          totalCount={answers.length}
          unit="câu đúng"
          bestStreak={
            countPracticeStreak(
              answers.map((answer) => answer.choice === answer.question.answerIndex),
            ).best
          }
        />
        <p>
          {mistakes.length
            ? "Ôn lại những từ dưới đây rồi luyện lại câu sai."
            : "Bạn đã làm đúng tất cả các câu trong phiên này."}
        </p>
        {mistakes.length > 0 && (
          <ul className="mistake-list">
            {mistakes.map(({ question, choice }) => (
              <li key={question.id}>
                <span lang="ja">{question.item.word}</span>
                <span>
                  <span className="muted">
                    {choice < 0 ? (
                      "Bạn chọn Không biết"
                    ) : (
                      <>
                        Bạn chọn:{" "}
                        <span lang={optionLang(question.kind)}>{question.options[choice]}</span>
                      </>
                    )}
                  </span>
                  <br />
                  <Explanation item={question.item} />
                </span>
              </li>
            ))}
          </ul>
        )}
        <div className="button-row">
          {mistakes.length > 0 && (
            <Button onClick={() => start(mistakes.map((mistake) => mistake.question))}>
              Luyện lại câu sai
            </Button>
          )}
          <Button variant="outline" onClick={() => start([])}>
            Chọn phiên mới
          </Button>
        </div>
      </div>
    );
  }

  const question = questions[index];
  const mondai = MONDAI[question.kind];
  const last = answers[answers.length - 1];
  const isCorrect = isChecked && last?.choice === question.answerIndex;
  let submitLabel = "Kiểm tra";
  if (isChecked) {
    submitLabel = index + 1 === questions.length ? "Xem kết quả" : "Câu tiếp theo";
  }
  return (
    <div className="practice-session practice-split" ref={sessionRef}>
      <div className="practice-top">
        <p>
          Từ vựng
          {mondai && (
            <>
              {" · "}
              <span lang="ja">{paperWording(level, mondai)}</span>
            </>
          )}
        </p>
        <span className="practice-top-end">
          <span>
            Câu {index + 1} / {questions.length}
          </span>
          <SoundToggle />
        </span>
      </div>
      <progress
        value={index + (isChecked ? 1 : 0)}
        max={questions.length}
        aria-label="Tiến độ phiên luyện"
      />
      <h2 className="practice-title">{TITLES[question.kind]}</h2>
      <div className="flashcard vocab-prompt" data-kind={question.kind}>
        <span
          className="vocab-prompt-text"
          lang={promptLang(question.kind)}
          data-testid="vocab-prompt"
        >
          {question.prompt}
        </span>
        {question.kind === "meaning" && question.item.word !== question.item.reading && (
          <span className="muted" lang="ja">
            {question.item.reading}
          </span>
        )}
      </div>
      <form ref={formRef} onSubmit={handleSubmit} className="form-card">
        <fieldset>
          <legend className="small muted">Chọn một đáp án</legend>
          <div className="choice-list">
            {question.options.map((option, optionIndex) => {
              const result =
                isChecked && last ? resultOf(question, last.choice, optionIndex) : undefined;
              return (
                <label
                  className="choice-option"
                  key={`${question.id}:${option}`}
                  data-result={result}
                >
                  <input
                    type="radio"
                    name="vocab-choice"
                    value={optionIndex}
                    checked={chosen === optionIndex}
                    disabled={isChecked}
                    onChange={() => setChosen(optionIndex)}
                  />
                  <span lang={optionLang(question.kind)}>{option}</span>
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
                </label>
              );
            })}
          </div>
        </fieldset>
        {inputError && (
          <p className="error-text" role="alert">
            {inputError}
          </p>
        )}
        {isChecked && (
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
              {isCorrect ? "Đúng rồi!" : "Chưa đúng."} <Explanation item={question.item} />
            </span>
          </div>
        )}
        <div className="button-row">
          <Button type="submit" ref={submitRef}>
            {submitLabel}
          </Button>
          {!isChecked && (
            <Button type="button" variant="outline" onClick={handleGiveUp}>
              Không biết
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
