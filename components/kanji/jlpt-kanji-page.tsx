import Link from "next/link";

import { JlptKanjiList } from "@/components/kanji/jlpt-kanji-list";
import { KanjiViewTabs } from "@/components/kanji/kanji-view-tabs";
import { SubjectStudyNav } from "@/components/self-study/subject-study-nav";
import { buttonVariants } from "@/components/ui/button";
import { kanjiGroupPages } from "@/lib/jlpt-list-pages";
import { KANJI_LEVEL_LABELS, KANJI_LEVELS } from "@/lib/jlpt-kanji";
import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";

import type { Metadata } from "next";
import type { KanjiLevel } from "@/lib/jlpt-kanji";

interface JlptKanjiPageProps {
  level: KanjiLevel;
  groupId: string;
}

/** The title and description of a group page; the first group's page is the level's list. */
export function jlptKanjiMetadata(level: KanjiLevel, groupId: string): Metadata {
  const label = KANJI_LEVEL_LABELS[level];
  const pages = kanjiGroupPages(level);
  const page = pages.find((candidate) => candidate.id === groupId) ?? pages[0];
  if (page === pages[0]) {
    return {
      title: `Kanji ${label} cho người Việt: âm Hán Việt và mẹo nhớ`,
      description: `Toàn bộ kanji thường gặp ở JLPT ${label}, chia nhóm, kèm âm Hán Việt, âm On, âm Kun, từ ví dụ, mẹo nhớ và chữ đã ra trong đề mẫu chính thức.`,
      alternates: { canonical: page.href },
    };
  }
  return {
    title: `Kanji ${label} nhóm ${page.title}: âm Hán Việt và mẹo nhớ`,
    description: `${page.items.length} kanji JLPT ${label} nhóm ${page.title}, kèm âm Hán Việt, âm On, âm Kun, từ ví dụ và mẹo nhớ.`,
    alternates: { canonical: page.href },
  };
}

// A level's kanji at one group: the heading, actions and level switch stay the same on every group.
export function JlptKanjiPage({ level, groupId }: JlptKanjiPageProps) {
  const data = KANJI_LEVEL_DATA[level];
  const label = KANJI_LEVEL_LABELS[level];
  return (
    <>
      <SubjectStudyNav subjectId="japanese" currentHref="/jlpt-kanji/n5" />
      <div className="page-heading">
        <div>
          <h1>Kanji {label} cho người Việt</h1>
          <p>
            {data.items.length} chữ, {data.groups.length} nhóm.
          </p>
        </div>
        <div className="kanji-level-actions">
          <div className="button-row">
            <Link href={`/jlpt-kanji/${level}/learn`} className={buttonVariants()}>
              Học chữ mới
            </Link>
            <Link
              href={`/jlpt-kanji/${level}/cards`}
              className={buttonVariants({ variant: "outline" })}
            >
              Flashcard
            </Link>
            <Link
              href={`/jlpt-kanji/${level}/practice`}
              className={buttonVariants({ variant: "outline" })}
            >
              Luyện dạng đề
            </Link>
            <Link
              href={`/jlpt-kanji/${level}/progress`}
              className={buttonVariants({ variant: "outline" })}
            >
              Hạng thuộc chữ
            </Link>
          </div>
          <nav className="kanji-games" aria-label="Trò chơi và mẹo kanji">
            <span>Thêm:</span>
            <Link href={`/jlpt-kanji/${level}/build`}>Ghép chữ từ các bộ</Link>
            <Link href={`/jlpt-kanji/${level}/challenge`}>Thử thách 60 giây</Link>
            <Link href="/jlpt-kanji/han-viet">Đoán âm On từ âm Hán Việt</Link>
          </nav>
        </div>
      </div>
      <nav className="kanji-level-switch" aria-label="Cấp độ">
        {KANJI_LEVELS.map((item) => (
          <Link
            key={item}
            href={`/jlpt-kanji/${item}`}
            aria-current={item === level ? "page" : undefined}
          >
            Kanji {KANJI_LEVEL_LABELS[item]}
          </Link>
        ))}
      </nav>
      <KanjiViewTabs level={level} current="topic" />
      <JlptKanjiList
        level={level}
        groupId={groupId}
        practiceHref={`/jlpt-kanji/${level}/practice`}
        cardsHref={`/jlpt-kanji/${level}/cards`}
        learnHref={`/jlpt-kanji/${level}/learn`}
      />
    </>
  );
}
