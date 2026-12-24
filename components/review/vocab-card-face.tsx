import { PronunciationButton } from "@/components/lessons/pronunciation-button";
import { VocabPicture } from "@/components/lessons/vocab-picture";

import type { StudyWord } from "@/lib/study-words";

interface VocabCardFaceProps {
  // The deck the card belongs to (a lesson ID, kanji-n4), which keys its sound.
  deckId: string;
  vocab: StudyWord;
  isFlipped: boolean;
  onFlip: () => void;
}

export function VocabCardFace({ deckId, vocab, isFlipped, onFlip }: VocabCardFaceProps) {
  // A single Japanese character is something to write, so it sits in a writing square.
  const isCharacter = vocab.lang === "ja" && [...vocab.front].length === 1;
  return (
    // A tap anywhere on the card turns it; "Lật thẻ" under it is the button for the keyboard and
    // for screen readers.
    <div className="flashcard" data-flipped={isFlipped} onClick={isFlipped ? undefined : onFlip}>
      <span
        className={isCharacter ? "flashcard-front writing-square" : "flashcard-front"}
        lang={vocab.lang}
      >
        {vocab.front}
      </span>
      {isFlipped && (
        <div className="flashcard-back" role="group" aria-label="Mặt sau" tabIndex={-1}>
          <VocabPicture src={vocab.image} size={96} className="flashcard-picture" />
          {vocab.reading && (
            <p lang={vocab.readingLang} className="reading-text">
              {vocab.reading}
            </p>
          )}
          {vocab.romanization && <p className="small muted">{vocab.romanization}</p>}
          <p>{vocab.meaning}</p>
          {vocab.examples && (
            <ul className="flashcard-examples" lang="ja">
              {vocab.examples.map((example) => (
                <li key={example.written}>
                  {example.written}（{example.reading}）<span lang="vi"> {example.meaning}</span>
                </li>
              ))}
            </ul>
          )}
          <PronunciationButton
            id={`${deckId}:${vocab.id}`}
            text={vocab.spokenText}
            label={vocab.audioLabel}
            audio={vocab.audio}
            locale={vocab.locale}
          />
        </div>
      )}
    </div>
  );
}
