"use client";

import { useState } from "react";

import { FuriganaText } from "@/components/lessons/japanese-text";
import { Button } from "@/components/ui/button";
import { hasPhraseSpaces } from "@/lib/japanese-text";

import type { PublicQuestion } from "@/lib/teaching-content";

interface SlideQuizProps {
  lesson: { id: string; lessonId: string; content: { questions: readonly PublicQuestion[] } };
  questionId: string;
  staticMode?: boolean;
  lang?: string;
}

export function SlideQuiz({ lesson, questionId, staticMode, lang = "ja" }: SlideQuizProps) {
  const question = lesson.content.questions.find((item) => item.id === questionId);
  const [result, setResult] = useState<{ answer: string; explain: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleReveal() {
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch(
        `/api/lessons/${lesson.lessonId}/questions/${questionId}?version=${lesson.id}`,
        { cache: "no-store" },
      );
      if (!response.ok) {
        throw new Error("Unable to load practice feedback.");
      }
      const data: unknown = await response.json();
      if (
        !data ||
        typeof data !== "object" ||
        !("answer" in data) ||
        !("explain" in data) ||
        typeof data.answer !== "string" ||
        typeof data.explain !== "string"
      ) {
        throw new Error("Invalid feedback response.");
      }
      setResult({ answer: data.answer, explain: data.explain });
    } catch {
      setError("Chưa tải được đáp án. Bạn thử lại nhé.");
    } finally {
      setIsLoading(false);
    }
  }

  if (!question) {
    return <p>Câu luyện chưa sẵn sàng.</p>;
  }

  return (
    <div className="slide-quiz">
      <h2>Cùng thử một câu</h2>
      {question.passage && (
        <p lang={lang} className="slide-passage">
          <FuriganaText text={question.passage} />
        </p>
      )}
      <p
        lang={lang}
        className="slide-japanese"
        data-spaced={hasPhraseSpaces(question.prompt) || undefined}
      >
        <FuriganaText text={question.prompt} />
      </p>
      {question.pieces && (
        <ul className="slide-order-pieces" aria-label="Các mảnh cần sắp xếp">
          {question.pieces.map((piece, index) => (
            <li key={index} lang={lang}>
              <FuriganaText text={piece} />
            </li>
          ))}
        </ul>
      )}
      {question.matchLeft && question.matchRight && (
        <div className="slide-match">
          <ol aria-label="Cột trái">
            {question.matchLeft.map((item, index) => (
              <li key={index} lang={lang}>
                <FuriganaText text={item} />
              </li>
            ))}
          </ol>
          <ol type="A" aria-label="Cột phải">
            {question.matchRight.map((item, index) => (
              <li key={index} lang={lang}>
                <FuriganaText text={item} />
              </li>
            ))}
          </ol>
        </div>
      )}
      {question.options && (
        <ol className="slide-options">
          {question.options.map((option, index) => (
            <li key={index} lang={lang} data-spaced={hasPhraseSpaces(option) || undefined}>
              <FuriganaText text={option} />
            </li>
          ))}
        </ol>
      )}
      {!staticMode && (
        <Button onClick={handleReveal} disabled={isLoading || Boolean(result)}>
          {isLoading ? "Đang tải…" : "Hiện đáp án"}
        </Button>
      )}
      {result && (
        <div className="quiz-feedback" role="status">
          <p lang={lang}>
            <FuriganaText text={result.answer} />
          </p>
          <p>
            <FuriganaText text={result.explain} />
          </p>
        </div>
      )}
      {error && (
        <p className="error-text" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
