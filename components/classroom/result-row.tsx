import { ExternalLink } from "lucide-react";

import { PassageDetails } from "@/components/classroom/passage-details";
import { GrammarLinkList } from "@/components/classroom/grammar-link-list";
import { QuestionImage } from "@/components/classroom/question-image";
import { TranscriptText } from "@/components/classroom/transcript-text";
import { FuriganaText } from "@/components/lessons/japanese-text";
import { answerLang } from "@/lib/assignment";
import { findGrammarLinks } from "@/lib/grammar-links";

import type { GrammarLinks } from "@/lib/grammar-links";
import type { ResultItem } from "@/lib/server/assignments";

interface ResultRowProps {
  item: ResultItem;
  /** The question's number in the whole attempt, kept when a filter hides other answers. */
  number: number;
  /** Class lessons by grammar id, for questions tagged with the point they test. */
  grammarLinks?: GrammarLinks;
}

/** One graded answer as the learner reviews it: on the results page and in the daily history. */
export function ResultRow({ item, number, grammarLinks }: ResultRowProps) {
  return (
    <div className="result-row" data-correct={item.isCorrect}>
      <p className="result-row-meta">
        <span className={`status-badge ${item.isCorrect ? "status-correct" : "status-wrong"}`}>
          {item.isCorrect ? "Đúng" : "Sai"}
        </span>{" "}
        Câu {number} · {item.pointsEarned}/{item.view.points} điểm
      </p>
      <PassageDetails passage={item.view.passage} lang={item.view.lang} />
      <p lang={item.view.lang} className="question-prompt">
        <FuriganaText text={item.view.prompt} />
      </p>
      {item.view.image && <QuestionImage src={item.view.image} position={number} />}
      <p>
        Bạn trả lời:{" "}
        {/* A wrong answer is red, as in the mistake book, so it stands apart from the key. */}
        <strong
          lang={answerLang(item.view)}
          className={item.isCorrect ? undefined : "answer-wrong"}
        >
          {item.answerText ? <FuriganaText text={item.answerText} /> : "(bỏ trống)"}
        </strong>
      </p>
      {!item.isCorrect && (
        <p>
          Đáp án:{" "}
          <strong lang={answerLang(item.view)}>
            <FuriganaText text={item.correctText} />
          </strong>
        </p>
      )}
      {item.hint && (
        <p className="answer-hint">
          <strong>{item.hint}</strong>
        </p>
      )}
      {item.transcript !== null && (
        <p className="transcript">
          Lời nghe:{" "}
          <span lang={item.view.lang}>
            <TranscriptText text={item.transcript} />
          </span>{" "}
          (bạn đã nghe {item.listenCount} lần)
        </p>
      )}
      {item.source?.audioUrl && (
        <p className="small">
          <a href={item.source.audioUrl} target="_blank" rel="noopener noreferrer">
            Nghe bản ghi âm gốc của phần này trên trang chính thức JLPT (jlpt.jp)
            <ExternalLink size={14} aria-hidden="true" className="inline-icon" />
          </a>
        </p>
      )}
      <p className="muted">
        <FuriganaText text={item.explain} />
      </p>
      <GrammarLinkList links={findGrammarLinks(item.grammarRefs, grammarLinks)} />
    </div>
  );
}
