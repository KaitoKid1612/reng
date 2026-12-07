import Link from "next/link";

import { GroupSwitcher } from "@/components/self-study/group-switcher";
import { JapaneseText } from "@/components/lessons/japanese-text";
import { radicalForms } from "@/lib/jlpt-kanji";
import { KANJI_RADICALS, phoneticFamilyOf } from "@/lib/kanji-data";

import type { JlptKanji, JlptKanjiLevelData } from "@/lib/jlpt-kanji";

interface JlptKanjiListProps {
  data: JlptKanjiLevelData;
  practiceHref: string;
  // The flashcards of the level, whose ratings start each character's review schedule.
  cardsHref: string;
}

// The note starts with the look-alike, which the card already shows large beside it.
function withoutLeadingKanji(note: string, kanji: string) {
  return note.startsWith(kanji) ? note.slice(kanji.length).trimStart() : note;
}

/** One kanji: readings, words, memory tip, its radical and the characters that share its sound. */
// A card under its radical's own heading leaves the radical line out (`showRadical`): every card
// of the group would repeat the heading above it.
export function KanjiCard({
  item,
  showRadical = true,
}: {
  item: JlptKanji;
  showRadical?: boolean;
}) {
  const radical = KANJI_RADICALS.get(item.radical);
  const family = phoneticFamilyOf(item.kanji);
  const others = family?.members.filter((member) => member !== item.kanji) ?? [];
  return (
    <li className="kanji-card" id={`kanji-${item.kanji}`}>
      <div className="kanji-card-head">
        <span className="kanji-glyph writing-square" lang="ja">
          {item.kanji}
        </span>
        <div className="kanji-card-title">
          <p className="kanji-han-viet">{item.hanViet}</p>
          <p className="kanji-meaning">{item.meaning}</p>
        </div>
        {item.paper && <span className="kanji-paper-badge">Đã ra đề</span>}
      </div>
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
      <ul className="kanji-words" aria-label={`Từ có chữ ${item.kanji}`}>
        {item.words.map((word) => (
          <li key={word.written}>
            <span lang="ja" className="kanji-word">
              {word.written}
            </span>{" "}
            <span lang="ja" className="kanji-word-reading">
              {word.reading}
            </span>{" "}
            <span className="kanji-word-meaning">{word.meaning}</span>
          </li>
        ))}
      </ul>
      <p className="kanji-tip">
        <strong>Mẹo nhớ:</strong> <JapaneseText text={item.tip} />
      </p>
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
    </li>
  );
}

// Every kanji of a level, group by group, each group with a link to practise just its words.
export function JlptKanjiList({ data, practiceHref, cardsHref }: JlptKanjiListProps) {
  return (
    <>
      <GroupSwitcher
        label="Nhóm chữ"
        unit="chữ"
        groupWord="Nhóm"
        groups={data.groups.map((group) => ({
          id: group.id,
          title: group.title,
          count: data.items.filter((item) => item.group === group.id).length,
        }))}
      >
        {data.groups.map((group) => {
          const items = data.items.filter((item) => item.group === group.id);
          return (
            <section
              className="kanji-group"
              id={group.id}
              data-switcher-group
              key={group.id}
              aria-labelledby={`${group.id}-title`}
            >
              <div className="kanji-group-head">
                <h2 id={`${group.id}-title`}>{group.title}</h2>
                <span className="kanji-count">{items.length} chữ</span>
                <Link href={`${practiceHref}?group=${group.id}`} className="kanji-group-practice">
                  Luyện nhóm này
                </Link>
                <Link href={`${cardsHref}?group=${group.id}`} className="kanji-group-cards">
                  Flashcard
                </Link>
              </div>
              <ul className="kanji-cards">
                {items.map((item) => (
                  <KanjiCard item={item} key={item.kanji} />
                ))}
              </ul>
            </section>
          );
        })}
      </GroupSwitcher>
    </>
  );
}
