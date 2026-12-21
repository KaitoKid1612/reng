import Link from "next/link";

import { JlptKanjiRadicals } from "@/components/kanji/jlpt-kanji-radicals";
import { KanjiViewTabs } from "@/components/kanji/kanji-view-tabs";
import { SubjectStudyNav } from "@/components/self-study/subject-study-nav";
import { buttonVariants } from "@/components/ui/button";
import { kanjiRadicalPages } from "@/lib/jlpt-list-pages";
import { KANJI_LEVEL_LABELS, KANJI_LEVELS } from "@/lib/jlpt-kanji";
import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";

import type { Metadata } from "next";
import type { KanjiLevel } from "@/lib/jlpt-kanji";

interface JlptKanjiRadicalsPageProps {
  level: KanjiLevel;
  radicalId: string;
}

/** The title and description of a radical page; the first radical's page is the level's list. */
export function jlptKanjiRadicalsMetadata(level: KanjiLevel, radicalId: string): Metadata {
  const label = KANJI_LEVEL_LABELS[level];
  const pages = kanjiRadicalPages(level);
  const page = pages.find((candidate) => candidate.id === radicalId) ?? pages[0];
  if (page === pages[0]) {
    return {
      title: `Kanji ${label} theo bộ thủ cho người Việt`,
      description: `Kanji JLPT ${label} xếp theo bộ thủ: tên bộ Hán Việt, nghĩa của bộ, các chữ cùng bộ kèm âm Hán Việt, âm On, âm Kun, từ ví dụ và mẹo nhớ.`,
      alternates: { canonical: page.href },
    };
  }
  const name = page.radical ? `bộ ${page.title}` : "các bộ chỉ có một chữ";
  return {
    title: `Kanji ${label} ${name} cho người Việt`,
    description: `${page.items.length} kanji JLPT ${label} thuộc ${name}, kèm nghĩa của bộ, âm Hán Việt, âm On, âm Kun, từ ví dụ và mẹo nhớ.`,
    alternates: { canonical: page.href },
  };
}

// A level's kanji at one radical: the heading and level switch stay the same on every radical.
export function JlptKanjiRadicalsPage({ level, radicalId }: JlptKanjiRadicalsPageProps) {
  const data = KANJI_LEVEL_DATA[level];
  const label = KANJI_LEVEL_LABELS[level];
  const radicalCount = new Set(data.items.map((item) => item.radical)).size;
  return (
    <>
      <SubjectStudyNav subjectId="japanese" currentHref="/jlpt-kanji/n5" />
      <div className="page-heading">
        <div>
          <h1>Kanji {label} theo bộ thủ</h1>
          <p>
            {data.items.length} chữ thuộc {radicalCount} bộ. Bộ thường cho biết nghĩa:{" "}
            <span lang="ja">休 体 住</span> có bộ Nhân <span lang="ja">亻</span> (người),{" "}
            <span lang="ja">海 洗 池</span> có bộ Thủy <span lang="ja">氵</span> (nước). Phần còn
            lại của chữ nhiều khi cho biết âm:{" "}
            <Link href="/jlpt-kanji/han-viet#cung-phan-am">xem các chữ cùng phần âm</Link>.
          </p>
        </div>
        <Link href={`/jlpt-kanji/${level}/practice`} className={buttonVariants()}>
          Luyện kanji {label}
        </Link>
      </div>
      <nav className="kanji-level-switch" aria-label="Cấp độ">
        {KANJI_LEVELS.map((item) => (
          <Link
            key={item}
            href={`/jlpt-kanji/${item}/radicals`}
            aria-current={item === level ? "page" : undefined}
          >
            Kanji {KANJI_LEVEL_LABELS[item]}
          </Link>
        ))}
      </nav>
      <KanjiViewTabs level={level} current="radical" />
      <JlptKanjiRadicals
        level={level}
        radicalId={radicalId}
        practiceHref={`/jlpt-kanji/${level}/practice`}
      />
    </>
  );
}
