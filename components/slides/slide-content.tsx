import Image from "next/image";

import { GrammarExplain } from "@/components/lessons/grammar-explain";
import { JapaneseText } from "@/components/lessons/japanese-text";
import { PronunciationButton } from "@/components/lessons/pronunciation-button";
import { SpeakerAvatar } from "@/components/lessons/speaker-avatar";
import { VocabPicture } from "@/components/lessons/vocab-picture";
import { SlideQuiz } from "@/components/slides/slide-quiz";
import { dialogueSides } from "@/lib/characters";
import { explainPoints } from "@/lib/grammar-search";
import { hasPhraseSpaces, toPlainJapanese, toSpeechText } from "@/lib/japanese-text";
import { cn } from "@/lib/utils";

import type { PublicLesson, PublicSlide } from "@/lib/lesson-schema";

interface SlideContentProps {
  slide: PublicSlide;
  lesson: PublicLesson;
  staticMode?: boolean;
}

// Beyond these counts a slide switches to a denser layout so it stays within 1280×720.
const COMPACT_VOCAB_ITEMS = 3;
const COMPACT_EXAMPLES = 1;
// A grammar slide holds the pattern at 72 px (about 16 Japanese characters a line, each line
// worth two explanation lines) and the explanation at 32 px (about 36 Japanese characters a
// line; Vietnamese letters are about half as wide). Measured in the deck, starter slides up to
// eight such lines fit and nine ran off the bottom, so past eight it switches to smaller type.
const PATTERN_ROW_UNITS = 16;
const EXPLANATION_ROW_UNITS = 36;
const MAX_GRAMMAR_ROWS = 8;
const WIDE_CHARACTER = /[\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]/u;

function lineUnits(text: string) {
  let units = 0;
  for (const character of toPlainJapanese(text)) {
    units += WIDE_CHARACTER.test(character) ? 1 : 0.55;
  }
  return units;
}
// About this many characters fit one line of a compact example; past four lines in all (two
// long question-and-answer examples, say) the slide runs off the bottom, so it gets denser.
const EXAMPLE_ROW_CHARACTERS = 26;
const DENSE_EXAMPLE_ROWS = 4;
// Measured in the 1280×720 deck: five full-size rows already run past the bottom edge, and
// seven or eight compact rows do too, so those get the dense layout.
const COMPACT_DIALOGUE_ROWS = 4;
const DENSE_DIALOGUE_ROWS = 6;
// About this many Japanese characters fit one row of a dialogue bubble at full size.
const DIALOGUE_ROW_CHARACTERS = 20;
// Full-size rows are about 62 px and compact rows about 44 px in the deck, so eight rows need the
// compact layout and the twelve-row maximum still fits.
const COMPACT_TABLE_ROWS = 7;

function TitleSlide({ slide }: SlideContentProps) {
  if (slide.type !== "title") {
    return null;
  }
  return (
    <div className="slide-title">
      <VocabPicture src={slide.image} size={160} className="slide-title-picture" />
      <p lang="ja" className="slide-japanese">
        <JapaneseText text={slide.jp} />
      </p>
      <h1>
        <JapaneseText text={slide.vi} />
      </h1>
      <p>Nhìn, nghe và cùng nói một câu.</p>
    </div>
  );
}

function VocabularySlide({ slide, lesson }: SlideContentProps) {
  if (slide.type !== "vocab") {
    return null;
  }
  const items = slide.refs.map((id) => lesson.content.vocab.find((entry) => entry.id === id));
  // One picture column for the whole slide keeps words aligned when some have no picture.
  const hasPictures = items.some((item) => item?.image);
  return (
    <div>
      <h2>Từ vựng</h2>
      <div
        className="slide-vocabulary"
        data-size={slide.refs.length > COMPACT_VOCAB_ITEMS ? "compact" : undefined}
        data-pictures={hasPictures ? "true" : undefined}
      >
        {items.map((item) => {
          if (!item) {
            return null;
          }
          const { id } = item;
          return (
            <div key={id}>
              {hasPictures && (
                <span className="vocab-picture-cell">
                  <VocabPicture src={item.image} size={80} />
                </span>
              )}
              <div className="slide-word">
                <span lang="ja" className="slide-japanese">
                  {item.kanji || item.jp}
                </span>
                {item.kanji && item.kanji !== item.jp && (
                  <span lang="ja" className="slide-reading">
                    {item.jp}
                  </span>
                )}
              </div>
              <span>
                <JapaneseText text={item.vi} />
              </span>
              <PronunciationButton
                id={`${lesson.lessonId}:${id}`}
                text={toSpeechText(item.jp)}
                label={item.romaji}
                audio={item.audio}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function GrammarSlide({ slide, lesson }: SlideContentProps) {
  if (slide.type !== "grammar") {
    return null;
  }
  const grammar = lesson.content.grammar.find((entry) => entry.id === slide.ref);
  if (!grammar) {
    return null;
  }
  const rows =
    2 * Math.ceil(lineUnits(grammar.pattern) / PATTERN_ROW_UNITS) +
    explainPoints(grammar.explain).reduce(
      (total, point) => total + Math.ceil(lineUnits(point) / EXPLANATION_ROW_UNITS),
      0,
    );
  return (
    <div className="slide-grammar" data-size={rows > MAX_GRAMMAR_ROWS ? "compact" : undefined}>
      <h2>Mẫu câu</h2>
      <p
        lang="ja"
        className="slide-japanese"
        data-spaced={hasPhraseSpaces(grammar.pattern) || undefined}
      >
        <JapaneseText text={grammar.pattern} />
      </p>
      <p className="slide-translation">
        <JapaneseText text={grammar.vi} />
      </p>
      <GrammarExplain text={grammar.explain} className="slide-explanation" />
    </div>
  );
}

function ExampleSlide({ slide, lesson, staticMode }: SlideContentProps) {
  if (slide.type !== "example") {
    return null;
  }
  const grammar = lesson.content.grammar.find((entry) => entry.id === slide.ref);
  if (!grammar) {
    return null;
  }
  const rows = grammar.examples.reduce(
    (total, example) =>
      total +
      Math.max(1, Math.ceil([...toPlainJapanese(example.jp)].length / EXAMPLE_ROW_CHARACTERS)),
    0,
  );
  let size: "compact" | "dense" | undefined;
  if (rows > DENSE_EXAMPLE_ROWS) {
    size = "dense";
  } else if (grammar.examples.length > COMPACT_EXAMPLES) {
    size = "compact";
  }
  return (
    <div>
      <h2>Câu ví dụ</h2>
      <div className="slide-examples" data-size={size}>
        {grammar.examples.map((example, index) => (
          <div key={index}>
            <p
              lang="ja"
              className="slide-japanese"
              data-spaced={hasPhraseSpaces(example.jp) || undefined}
            >
              <JapaneseText text={example.jp} />
            </p>
            <div className="slide-example-meaning">
              <p
                className={
                  slide.reveal && !staticMode ? "fragment slide-translation" : "slide-translation"
                }
              >
                <JapaneseText text={example.vi} />
              </p>
              <PronunciationButton
                id={`${lesson.lessonId}:${grammar.id}:${index}`}
                text={toSpeechText(example.jp)}
                label={toPlainJapanese(example.jp)}
                audio={example.audio}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function DialogueSlide({ slide, lesson, staticMode }: SlideContentProps) {
  if (slide.type !== "dialogue") {
    return null;
  }
  // Long sentences wrap, so the dense layout follows wrapped rows, not only the line count.
  const rows = slide.lines.reduce(
    (total, line) =>
      total +
      Math.max(1, Math.ceil([...toPlainJapanese(line.jp)].length / DIALOGUE_ROW_CHARACTERS)),
    0,
  );
  const isCompact = rows > COMPACT_DIALOGUE_ROWS;
  const isDense = rows > DENSE_DIALOGUE_ROWS;
  const sides = dialogueSides(slide.lines.map((line) => line.speaker));
  return (
    <div>
      <h2>
        <JapaneseText text={slide.title} />
      </h2>
      <ol
        className={cn(
          "slide-dialogue slide-dialogue-ja",
          isCompact && "is-compact",
          isDense && "is-dense",
        )}
      >
        {slide.lines.map((line, index) => (
          <li key={index} data-side={sides[index]}>
            <span className="dialogue-person">
              <SpeakerAvatar speaker={line.speaker} />
              <span className="dialogue-speaker">
                <JapaneseText text={line.speaker} />
              </span>
            </span>
            <div className="dialogue-bubble">
              <p lang="ja" className="slide-dialogue-line">
                <JapaneseText text={line.jp} />
              </p>
              <p
                className={
                  slide.reveal && !staticMode ? "fragment slide-translation" : "slide-translation"
                }
              >
                <JapaneseText text={line.vi} />
              </p>
            </div>
            <PronunciationButton
              id={`${lesson.lessonId}:${slide.id}:${index}`}
              text={toSpeechText(line.jp)}
              label={toPlainJapanese(line.jp)}
              audio={null}
            />
          </li>
        ))}
      </ol>
    </div>
  );
}

function TableSlide({ slide, staticMode }: SlideContentProps) {
  if (slide.type !== "table") {
    return null;
  }
  const answerColumn = slide.revealLastColumn && !staticMode ? slide.columns.length - 1 : -1;
  return (
    <div>
      <h2>
        <JapaneseText text={slide.title} />
      </h2>
      <table
        className="slide-table"
        data-size={slide.rows.length > COMPACT_TABLE_ROWS ? "compact" : undefined}
      >
        <thead>
          <tr>
            {slide.columns.map((column, index) => (
              <th key={index} scope="col">
                <JapaneseText text={column} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {slide.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex} className={cellIndex === answerColumn ? "fragment" : undefined}>
                  <JapaneseText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function QuizSlide({ slide, lesson, staticMode }: SlideContentProps) {
  return slide.type === "quiz" ? (
    <SlideQuiz lesson={lesson} questionId={slide.ref} staticMode={staticMode} />
  ) : null;
}

function NoteSlide({ slide }: SlideContentProps) {
  return slide.type === "note" ? (
    <div>
      <h2>
        <JapaneseText text={slide.title} />
      </h2>
      <p className="slide-explanation slide-note-body">
        <JapaneseText text={slide.body.replaceAll("\\n", "\n")} />
      </p>
    </div>
  ) : null;
}

function ImageSlide({ slide }: SlideContentProps) {
  return slide.type === "image" ? (
    <figure>
      <Image
        src={slide.src}
        alt={slide.alt}
        width={1000}
        height={480}
        unoptimized
        style={{ objectFit: "contain" }}
      />
      <figcaption>{slide.caption}</figcaption>
    </figure>
  ) : null;
}

const SLIDE_RENDERERS = {
  title: TitleSlide,
  vocab: VocabularySlide,
  grammar: GrammarSlide,
  example: ExampleSlide,
  dialogue: DialogueSlide,
  table: TableSlide,
  quiz: QuizSlide,
  note: NoteSlide,
  image: ImageSlide,
};

export function SlideContent(props: SlideContentProps) {
  const Renderer = SLIDE_RENDERERS[props.slide.type];
  return <Renderer {...props} />;
}
