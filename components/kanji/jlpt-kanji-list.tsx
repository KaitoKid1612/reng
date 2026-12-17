import Link from "next/link";

import { KanjiDetails } from "@/components/kanji/kanji-details";
import { JapaneseText } from "@/components/lessons/japanese-text";
import { GroupSwitcher } from "@/components/self-study/group-switcher";
import { PagedList } from "@/components/ui/paged-list";

import type { JlptKanji, JlptKanjiLevelData } from "@/lib/jlpt-kanji";

const CARDS_PER_PAGE = 6;

interface JlptKanjiListProps {
  data: JlptKanjiLevelData;
  practiceHref: string;
  // The flashcards of the level, whose ratings start each character's review schedule.
  cardsHref: string;
  learnHref: string;
}

interface KanjiCardProps {
  item: JlptKanji;
  showRadical?: boolean;
  learnHref?: string;
}

/**
 * One kanji as a learner first meets it: the character, its Sino-Vietnamese name and meaning, its
 * words and a memory tip. Readings, radical, look-alikes and papers wait behind "Xem thêm".
 */
function KanjiCard({ item, showRadical = true, learnHref }: KanjiCardProps) {
  return (
    <>
      <div className="kanji-card-head">
        <span className="kanji-glyph writing-square" lang="ja">
          {item.kanji}
        </span>
        <div className="kanji-card-title">
          <p className="kanji-meaning">{item.meaning}</p>
          <p className="kanji-han-viet">{item.hanViet}</p>
        </div>
        {item.paper && <span className="kanji-paper-badge">Đã ra đề</span>}
      </div>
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
      {learnHref && (
        <Link href={learnHref} className="kanji-group-practice">
          Học bộ này
        </Link>
      )}
      <details className="kanji-more">
        <summary>Xem thêm: âm On・Kun, bộ, chữ dễ nhầm</summary>
        <KanjiDetails item={item} showRadical={showRadical} />
      </details>
    </>
  );
}

interface KanjiCardListProps {
  items: readonly JlptKanji[];
  showRadical?: boolean;
  learnHrefOf?: (item: JlptKanji) => string;
}

/** The cards of one group, a page at a time; a link to #kanji-<chữ> opens the page with it. */
export function KanjiCardList({ items, showRadical, learnHrefOf }: KanjiCardListProps) {
  return (
    <PagedList
      className="kanji-cards"
      pageSize={CARDS_PER_PAGE}
      unit="chữ"
      searchLabel="Tìm chữ, âm Hán Việt hoặc nghĩa"
      items={items.map((item) => ({
        key: item.kanji,
        text: `${item.kanji} ${item.hanViet} ${item.meaning}`,
        id: `kanji-${item.kanji}`,
        className: "kanji-card",
        content: (
          <KanjiCard item={item} showRadical={showRadical} learnHref={learnHrefOf?.(item)} />
        ),
      }))}
    />
  );
}

// Every kanji of a level, group by group, each group with links to learn, practise or review it.
export function JlptKanjiList({ data, practiceHref, cardsHref, learnHref }: JlptKanjiListProps) {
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
              data-switcher-group={group.id}
              key={group.id}
              aria-labelledby={`${group.id}-title`}
            >
              <div className="kanji-group-head">
                <h2 id={`${group.id}-title`}>{group.title}</h2>
                <span className="kanji-count">{items.length} chữ</span>
                <Link href={`${learnHref}?group=${group.id}`} className="kanji-group-learn">
                  Học nhóm này
                </Link>
                <Link href={`${practiceHref}?group=${group.id}`} className="kanji-group-practice">
                  Luyện đề
                </Link>
                <Link href={`${cardsHref}?group=${group.id}`} className="kanji-group-cards">
                  Flashcard
                </Link>
              </div>
              <KanjiCardList items={items} />
            </section>
          );
        })}
      </GroupSwitcher>
    </>
  );
}
