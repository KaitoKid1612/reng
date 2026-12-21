import "@fontsource/klee-one/400.css";

import Link from "next/link";

import { KanjiDetails } from "@/components/kanji/kanji-details";
import { JapaneseText } from "@/components/lessons/japanese-text";
import { GroupSwitcher } from "@/components/self-study/group-switcher";
import { PagedList } from "@/components/ui/paged-list";
import { kanjiGroupPages, legacyAnchorsOf } from "@/lib/jlpt-list-pages";

import type { JlptKanji, KanjiLevel } from "@/lib/jlpt-kanji";

const CARDS_PER_PAGE = 6;

interface JlptKanjiListProps {
  level: KanjiLevel;
  groupId: string;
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

// One group of a level's kanji, with the chips to the other groups and links to learn, practise
// or review it.
export function JlptKanjiList({
  level,
  groupId,
  practiceHref,
  cardsHref,
  learnHref,
}: JlptKanjiListProps) {
  const pages = kanjiGroupPages(level);
  const group = pages.find((page) => page.id === groupId) ?? pages[0];
  return (
    <GroupSwitcher
      label="Nhóm chữ"
      unit="chữ"
      groupWord="Nhóm"
      groups={pages.map((page) => ({
        id: page.id,
        title: page.title,
        count: page.items.length,
        href: page.href,
      }))}
      activeId={group.id}
      legacyTargets={
        group === pages[0] ? legacyAnchorsOf(pages, (item) => `kanji-${item.kanji}`) : undefined
      }
    >
      <section className="kanji-group" id={group.id} aria-labelledby={`${group.id}-title`}>
        <div className="kanji-group-head">
          <h2 id={`${group.id}-title`}>{group.title}</h2>
          <span className="kanji-count">{group.items.length} chữ</span>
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
        <KanjiCardList items={group.items} />
      </section>
    </GroupSwitcher>
  );
}
