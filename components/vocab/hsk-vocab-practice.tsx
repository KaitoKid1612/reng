"use client";

import { Check, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { usePracticeKeys } from "@/components/practice-keys";
import { recordPracticeAnswer } from "@/components/progress/practice-tally";
import { SoundToggle } from "@/components/sound-toggle";
import { AnswerVerdict } from "@/components/ui/answer-verdict";
import { Button } from "@/components/ui/button";
import { PracticeScore } from "@/components/ui/score-ring";
import { createHskVocabSession, HSK_VOCAB_KIND_LABELS, HSK_VOCAB_KINDS } from "@/lib/hsk-vocab";
import { countPracticeStreak } from "@/lib/practice-streak";

import type { HskVocabKind, HskVocabQuestion, HskWord } from "@/lib/hsk-vocab";
import type { FormEvent } from "react";

interface HskVocabPracticeProps {
  items: readonly HskWord[];
  // Wrong options come from the whole level, not only the lesson.
  pool: readonly HskWord[];
}

interface Answer {
  question: HskVocabQuestion;
  // -1: the learner pressed "Không biết".
  choice: number;
}

interface ExplanationProps {
  item: HskWord;
}

const TITLES: Record<HskVocabKind, string> = {
  meaning: "Từ này nghĩa là gì?",
  word: "Từ tiếng Trung nào có nghĩa này?",
  pinyin: "Từ này đọc thế nào?",
};

const PROMPT_LANGS: Record<HskVocabKind, string> = {
  meaning: "zh-Hans",
  word: "vi",
  pinyin: "zh-Hans",
};

const OPTION_LANGS: Record<HskVocabKind, string> = {
  meaning: "vi",
  word: "zh-Hans",
  pinyin: "zh-Latn-pinyin",
};

function resultOf(question: HskVocabQuestion, chosen: number, index: number) {
  if (index === question.answerIndex) {
    return "correct";
  }
  return chosen === index ? "wrong" : undefined;
}

function Explanation({ item }: ExplanationProps) {
  return (
    <>
      <p>
        <strong lang="zh-Hans">{item.word}</strong>{" "}
        <span lang="zh-Latn-pinyin">({item.reading})</span>: <strong>{item.meaning}</strong>
      </p>
      <p className="answer-example">
        <span lang="zh-Hans">{item.example.text}</span>
        <span lang="zh-Latn-pinyin">{item.example.reading}</span>
        <span className="muted">{item.example.meaning}</span>
      </p>
    </>
  );
}

export function HskVocabPractice({ items, pool }: HskVocabPracticeProps) {
  const [kinds, setKinds] = useState<HskVocabKind[]>([...HSK_VOCAB_KINDS]);
  const canStart = kinds.length > 0;
  const [questionCount, setQuestionCount] = useState(items.length > 10 ? "10" : "all");
  const [questions, setQuestions] = useState<HskVocabQuestion[]>([]);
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

  function start(next: HskVocabQuestion[]) {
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
    start(createHskVocabSession(items, kinds, count, pool));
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
    recordPracticeAnswer(chosen === question.answerIndex);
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
          <legend>Dạng câu</legend>
          <div className="group-options">
            {HSK_VOCAB_KINDS.map((kind) => (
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
                {HSK_VOCAB_KIND_LABELS[kind]}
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
                <span lang="zh-Hans">{question.item.word}</span>
                <div>
                  <p className="muted">
                    {choice < 0 ? (
                      "Bạn chọn Không biết"
                    ) : (
                      <>
                        Bạn chọn:{" "}
                        <span lang={OPTION_LANGS[question.kind]}>{question.options[choice]}</span>
                      </>
                    )}
                  </p>
                  <Explanation item={question.item} />
                </div>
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
  const last = answers[answers.length - 1];
  const isCorrect = isChecked && last?.choice === question.answerIndex;
  let submitLabel = "Kiểm tra";
  if (isChecked) {
    submitLabel = index + 1 === questions.length ? "Xem kết quả" : "Câu tiếp theo";
  }
  return (
    <div className="practice-session practice-split" ref={sessionRef}>
      <div className="practice-top">
        <p>Từ vựng HSK 1</p>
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
          lang={PROMPT_LANGS[question.kind]}
          data-testid="vocab-prompt"
        >
          {question.prompt}
        </span>
        {question.kind === "meaning" && (
          <span className="muted" lang="zh-Latn-pinyin">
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
                  <span lang={OPTION_LANGS[question.kind]}>{option}</span>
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
          <AnswerVerdict isCorrect={isCorrect}>
            <Explanation item={question.item} />
          </AnswerVerdict>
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
