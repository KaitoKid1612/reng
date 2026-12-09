import Link from "next/link";

import { KanjiCard } from "@/components/kanji/jlpt-kanji-list";
import { GroupSwitcher } from "@/components/self-study/group-switcher";
import { groupByRadical, KANJI_LEVELS, radicalForms } from "@/lib/jlpt-kanji";
import { KANJI_LEVEL_DATA, KANJI_RADICALS } from "@/lib/kanji-data";

import type { KanjiLevel } from "@/lib/jlpt-kanji";

interface JlptKanjiRadicalsProps {
  level: KanjiLevel;
  practiceHref: string;
}

const OTHER_ID = "bo-khac";

const LEARNT_LABELS: Record<KanjiLevel, string> = { n5: "", n4: "N5", n3: "N5 và N4" };

function radicalId(number: number) {
  return `bo-${number}`;
}

/**
 * A level's kanji by radical, one radical at a time: its forms, name and meaning, then the cards.
 * Above N5 a radical also lists the lower levels' kanji that have it, already learnt. Radicals with a single
 * kanji at the level share one last group, where each card names its radical.
 */
export function JlptKanjiRadicals({ level, practiceHref }: JlptKanjiRadicalsProps) {
  const data = KANJI_LEVEL_DATA[level];
  const { shared, single } = groupByRadical(data, KANJI_RADICALS);
  const lower = KANJI_LEVELS.slice(0, KANJI_LEVELS.indexOf(level)).flatMap((lowerLevel) =>
    KANJI_LEVEL_DATA[lowerLevel].items.map((item) => ({ item, level: lowerLevel })),
  );
  const singleItems = single.flatMap((group) => group.items);
  return (
    <GroupSwitcher
      label="Bộ thủ"
      unit="chữ"
      groupWord="Bộ"
      groups={[
        ...shared.map((group) => ({
          id: radicalId(group.radical.number),
          // The forms a learner meets inside characters (亻, 氵, 辶), not only the Kangxi one.
          title: `${radicalForms(group.radical)} ${group.radical.name}`,
          count: group.items.length,
        })),
        { id: OTHER_ID, title: "Bộ khác", count: singleItems.length },
      ]}
    >
      {shared.map(({ radical, items }) => {
        const id = radicalId(radical.number);
        const learnt = lower.filter(({ item }) => item.radical === radical.number);
        return (
          <section
            className="kanji-group"
            id={id}
            data-switcher-group
            key={id}
            aria-labelledby={`${id}-title`}
          >
            <div className="kanji-radical-head">
              <span className="kanji-radical-big" lang="ja" aria-hidden="true">
                {radicalForms(radical)}
              </span>
              <div>
                <h2 id={`${id}-title`}>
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
                        <Link
                          href={`/jlpt-kanji/${itemLevel}/radicals#kanji-${item.kanji}`}
                          lang="ja"
                        >
                          {item.kanji}
                        </Link>
                      </span>
                    ))}
                  </p>
                )}
              </div>
              <div className="kanji-radical-actions">
                <span className="kanji-count">{items.length} chữ</span>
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
            <ul className="kanji-cards">
              {items.map((item) => (
                <KanjiCard item={item} key={item.kanji} showRadical={false} />
              ))}
            </ul>
          </section>
        );
      })}
      <section
        className="kanji-group"
        id={OTHER_ID}
        data-switcher-group
        aria-labelledby={`${OTHER_ID}-title`}
      >
        <div className="kanji-group-head">
          <h2 id={`${OTHER_ID}-title`}>Bộ khác</h2>
          <span className="kanji-count">{singleItems.length} chữ</span>
        </div>
        <p className="kanji-radical-meaning">
          Mỗi bộ dưới đây chỉ có một chữ ở {level.toUpperCase()}; bộ của chữ ghi trên từng thẻ.
          Nhiều chữ ở đây chính là một bộ (山 Sơn, 川 Xuyên, 火 Hỏa, 魚 Ngư): học chữ là học luôn
          bộ.
        </p>
        <ul className="kanji-cards">
          {singleItems.map((item) => (
            <KanjiCard
              item={item}
              key={item.kanji}
              learnHref={`/jlpt-kanji/${level}/learn?radical=${item.radical}`}
            />
          ))}
        </ul>
      </section>
    </GroupSwitcher>
  );
}
