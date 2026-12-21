import Link from "next/link";

import { KanjiCardList } from "@/components/kanji/jlpt-kanji-list";
import { GroupSwitcher } from "@/components/self-study/group-switcher";
import { kanjiRadicalCardPath, kanjiRadicalPages, legacyAnchorsOf } from "@/lib/jlpt-list-pages";
import { KANJI_LEVELS, radicalForms } from "@/lib/jlpt-kanji";
import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";

import type { KanjiLevel } from "@/lib/jlpt-kanji";

interface JlptKanjiRadicalsProps {
  level: KanjiLevel;
  radicalId: string;
  practiceHref: string;
}

const LEARNT_LABELS: Record<KanjiLevel, string> = { n5: "", n4: "N5", n3: "N5 và N4" };

/**
 * A level's kanji at one radical: its forms, name and meaning, then the cards. Above N5 a radical
 * also lists the lower levels' kanji that have it, already learnt. Radicals with a single kanji at
 * the level share one last page, where each card names its radical.
 */
export function JlptKanjiRadicals({ level, radicalId, practiceHref }: JlptKanjiRadicalsProps) {
  const pages = kanjiRadicalPages(level);
  const page = pages.find((candidate) => candidate.id === radicalId) ?? pages[0];
  const { radical } = page;
  const learnt = radical
    ? KANJI_LEVELS.slice(0, KANJI_LEVELS.indexOf(level)).flatMap((lowerLevel) =>
        KANJI_LEVEL_DATA[lowerLevel].items
          .filter((item) => item.radical === radical.number)
          .map((item) => ({ item, level: lowerLevel })),
      )
    : [];
  return (
    <GroupSwitcher
      label="Bộ thủ"
      unit="chữ"
      groupWord="Bộ"
      groups={pages.map((candidate) => ({
        id: candidate.id,
        title: candidate.title,
        count: candidate.items.length,
        href: candidate.href,
      }))}
      activeId={page.id}
      legacyTargets={
        page === pages[0] ? legacyAnchorsOf(pages, (item) => `kanji-${item.kanji}`) : undefined
      }
    >
      {radical ? (
        <section className="kanji-group" id={page.id} aria-labelledby={`${page.id}-title`}>
          <div className="kanji-radical-head">
            <span className="kanji-radical-big" lang="ja" aria-hidden="true">
              {radicalForms(radical)}
            </span>
            <div>
              <h2 id={`${page.id}-title`}>
                Bộ {radical.name} <span lang="ja">{radicalForms(radical)}</span>
              </h2>
              <p className="kanji-radical-meaning">
                {radical.structural
                  ? `Nghĩa: ${radical.meaning}. Bộ này chỉ để tra từ điển; các chữ dưới đây không cùng nghĩa.`
                  : `Nghĩa: ${radical.meaning}. Chữ có bộ này thường liên quan tới ${radical.meaning.replace(/\s*\(.*\)$/u, "")}.`}
              </p>
              {learnt.length > 0 && (
                <p className="kanji-radical-learnt">
                  Đã học ở {LEARNT_LABELS[level]}:{" "}
                  {learnt.map(({ item, level: itemLevel }, index) => (
                    <span key={item.kanji}>
                      {index > 0 && " "}
                      <Link href={kanjiRadicalCardPath(itemLevel, item)} lang="ja">
                        {item.kanji}
                      </Link>
                    </span>
                  ))}
                </p>
              )}
            </div>
            <div className="kanji-radical-actions">
              <span className="kanji-count">{page.items.length} chữ</span>
              <Link
                href={`/jlpt-kanji/${level}/learn?radical=${radical.number}`}
                className="kanji-group-practice"
              >
                Học bộ này
              </Link>
              <Link
                href={`${practiceHref}?radical=${radical.number}`}
                className="kanji-group-practice"
              >
                Luyện bộ này
              </Link>
            </div>
          </div>
          <KanjiCardList items={page.items} showRadical={false} />
        </section>
      ) : (
        <section className="kanji-group" id={page.id} aria-labelledby={`${page.id}-title`}>
          <div className="kanji-group-head">
            <h2 id={`${page.id}-title`}>Bộ khác</h2>
            <span className="kanji-count">{page.items.length} chữ</span>
          </div>
          <p className="kanji-radical-meaning">
            Mỗi bộ dưới đây chỉ có một chữ ở {level.toUpperCase()}; bộ của chữ ghi trên từng thẻ.
            Nhiều chữ ở đây chính là một bộ (山 Sơn, 川 Xuyên, 火 Hỏa, 魚 Ngư): học chữ là học luôn
            bộ.
          </p>
          <KanjiCardList
            items={page.items}
            learnHrefOf={(item) => `/jlpt-kanji/${level}/learn?radical=${item.radical}`}
          />
        </section>
      )}
    </GroupSwitcher>
  );
}
