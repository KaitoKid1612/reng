import "@fontsource/klee-one/400.css";

import Link from "next/link";

import { KanjiDetails } from "@/components/kanji/kanji-details";
import { KanjiStrokeOrder } from "@/components/kanji/kanji-stroke-order";
import { KanjiWritingPad } from "@/components/kanji/kanji-writing-pad";
import { JapaneseText } from "@/components/lessons/japanese-text";
import { PronunciationButton } from "@/components/lessons/pronunciation-button";
import { radicalForms } from "@/lib/jlpt-kanji";
import { kanjiRadicalCardPath } from "@/lib/jlpt-list-pages";
import { KANJI_RADICALS } from "@/lib/kanji-data";
import { KANJI_STROKE_GRID } from "@/lib/kanji-strokes";
import { partNameOf, partsOf } from "@/lib/server/kanji-parts";

import type { JlptKanji, KanjiLevel } from "@/lib/jlpt-kanji";

interface KanjiStudyStepProps {
  item: JlptKanji;
  level: KanjiLevel;
  // KanjiVG's strokes; a character without them shows as text and has no writing square.
  strokes: readonly string[] | undefined;
}

/**
 * One new character, the way kanji apps teach it: how it is written, what it means, a memory tip
 * and its words to hear, then a square to write it in. The rest waits behind "Xem thêm".
 */
export function KanjiStudyStep({ item, level, strokes }: KanjiStudyStepProps) {
  const radical = KANJI_RADICALS.get(item.radical);
  const parts = partsOf(item.kanji);
  return (
    <article className="kanji-study" aria-labelledby={`study-${item.kanji}`}>
      <div className="kanji-study-main">
        {strokes ? (
          <KanjiStrokeOrder kanji={item.kanji} strokes={strokes} />
        ) : (
          <span className="kanji-study-glyph writing-square" lang="ja">
            {item.kanji}
          </span>
        )}
        <div className="kanji-study-text">
          <h2 id={`study-${item.kanji}`}>
            <span className="visually-hidden" lang="ja">
              {item.kanji}:{" "}
            </span>
            {item.meaning}
          </h2>
          <p className="kanji-study-han-viet">
            Âm Hán Việt <strong>{item.hanViet.toLocaleUpperCase("vi")}</strong>
          </p>
          <p className="kanji-tip">
            <strong>Mẹo nhớ:</strong> <JapaneseText text={item.tip} />
          </p>
          {radical && (
            <p>
              <Link href={kanjiRadicalCardPath(level, item)}>
                Bộ {radical.name} <span lang="ja">{radicalForms(radical)}</span>
              </Link>
            </p>
          )}
          {strokes && parts.length > 0 && (
            <figure className="kanji-study-parts">
              <svg
                className="kanji-build-result"
                viewBox={`0 0 ${KANJI_STROKE_GRID} ${KANJI_STROKE_GRID}`}
                aria-hidden="true"
              >
                {parts.map((part, index) => (
                  <g data-part={index} key={part.strokes[0]}>
                    {part.strokes.map((stroke) => (
                      <path key={stroke} d={strokes[stroke]} />
                    ))}
                  </g>
                ))}
              </svg>
              <figcaption>
                Cấu tạo{" "}
                {parts.map((part, index) => (
                  <span key={part.strokes[0]}>
                    {index > 0 && " + "}
                    <strong data-part={index}>
                      <span lang="ja">{part.part}</span> {partNameOf(part.part)}
                    </strong>
                  </span>
                ))}
              </figcaption>
            </figure>
          )}
          <ul className="kanji-study-words" aria-label={`Từ có chữ ${item.kanji}`}>
            {item.words.map((word) => (
              <li key={word.written}>
                <span>
                  <span lang="ja" className="kanji-word">
                    {word.written}
                  </span>{" "}
                  <span lang="ja" className="kanji-word-reading">
                    {word.reading}
                  </span>
                  <br />
                  <span className="kanji-word-meaning">{word.meaning}</span>
                </span>
                <PronunciationButton
                  id={`kanji-${level}:${item.kanji}:${word.written}`}
                  text={word.reading}
                  label={word.written}
                  audio={null}
                  locale="ja-JP"
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
      {strokes && (
        <section className="kanji-study-writing" aria-label={`Tập viết chữ ${item.kanji}`}>
          <h3>Tập viết</h3>
          <KanjiWritingPad kanji={item.kanji} strokes={strokes} />
        </section>
      )}
      <details className="kanji-more">
        <summary>Xem thêm: âm On・Kun, bộ, chữ dễ nhầm</summary>
        <KanjiDetails item={item} />
      </details>
    </article>
  );
}
