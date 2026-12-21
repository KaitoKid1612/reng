import "@fontsource/klee-one/400.css";

import { JapaneseText } from "@/components/lessons/japanese-text";
import { radicalForms } from "@/lib/jlpt-kanji";
import { KANJI_RADICALS, phoneticFamilyOf } from "@/lib/kanji-data";

import type { JlptKanji } from "@/lib/jlpt-kanji";

interface KanjiDetailsProps {
  item: JlptKanji;
  // A card under its radical's own heading leaves the radical line out: every card of the group
  // would repeat the heading above it.
  showRadical?: boolean;
}

// The note starts with the look-alike, which the list already shows large beside it.
function withoutLeadingKanji(note: string, kanji: string) {
  return note.startsWith(kanji) ? note.slice(kanji.length).trimStart() : note;
}

/**
 * What a learner looks up once the meaning and words are known: the On and Kun readings, the
 * radical, the characters sharing its sound part, look-alikes and the sample papers that asked it.
 * Kept behind "Xem thêm" so a first look at a character stays short.
 */
export function KanjiDetails({ item, showRadical = true }: KanjiDetailsProps) {
  const radical = KANJI_RADICALS.get(item.radical);
  const family = phoneticFamilyOf(item.kanji);
  const others = family?.members.filter((member) => member !== item.kanji) ?? [];
  return (
    <div className="kanji-details">
      <dl className="kanji-readings">
        <div>
          <dt>Âm On</dt>
          <dd lang="ja">{item.on.join("、") || "—"}</dd>
        </div>
        <div>
          <dt>Âm Kun</dt>
          <dd lang="ja">{item.kun.join("、") || "—"}</dd>
        </div>
      </dl>
      {radical && showRadical && (
        <p className="kanji-radical-line">
          <span className="kanji-radical-label">Bộ</span>{" "}
          <span lang="ja" className="kanji-radical-glyph">
            {radicalForms(radical)}
          </span>{" "}
          {radical.name} ({radical.meaning})
        </p>
      )}
      {family && (
        <p className="kanji-radical-line">
          <span className="kanji-radical-label">Cùng âm</span>{" "}
          <span lang="ja" className="kanji-radical-glyph">
            {others.join(" ")}
          </span>{" "}
          cùng đọc <span lang="ja">{family.reading}</span>
        </p>
      )}
      {item.lookalikes && (
        <div className="kanji-lookalikes">
          <p>Dễ nhầm với:</p>
          <ul>
            {item.lookalikes.map((lookalike) => (
              <li key={lookalike.kanji}>
                <span lang="ja" className="kanji-lookalike-glyph">
                  {lookalike.kanji}
                </span>{" "}
                <JapaneseText text={withoutLeadingKanji(lookalike.note, lookalike.kanji)} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {item.paper && (
        <p className="kanji-paper">
          Đề mẫu chính thức đã hỏi:{" "}
          {item.paper.map((paper, index) => (
            <span key={`${paper.year}-${paper.word}`}>
              {index > 0 && ", "}
              <span lang="ja">{paper.word}</span> ({paper.year})
            </span>
          ))}
        </p>
      )}
    </div>
  );
}
