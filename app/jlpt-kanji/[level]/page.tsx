import Link from "next/link";

import { KanjiViewTabs } from "@/components/kanji/kanji-view-tabs";
import { JlptKanjiList } from "@/components/kanji/jlpt-kanji-list";
import { SubjectStudyNav } from "@/components/self-study/subject-study-nav";
import { buttonVariants } from "@/components/ui/button";
import { isKanjiLevel, KANJI_LEVEL_LABELS, KANJI_LEVELS } from "@/lib/jlpt-kanji";
import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";

import type { Metadata } from "next";

interface JlptKanjiPageProps {
  params: Promise<{ level: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return KANJI_LEVELS.map((level) => ({ level }));
}

export async function generateMetadata({ params }: JlptKanjiPageProps): Promise<Metadata> {
  const { level } = await params;
  const label = isKanjiLevel(level) ? KANJI_LEVEL_LABELS[level] : "";
  return {
    title: `Kanji ${label} cho người Việt: âm Hán Việt và mẹo nhớ`,
    description: `Toàn bộ kanji thường gặp ở JLPT ${label}, chia nhóm, kèm âm Hán Việt, âm On, âm Kun, từ ví dụ, mẹo nhớ và chữ đã ra trong đề mẫu chính thức.`,
    alternates: { canonical: `/jlpt-kanji/${level}` },
  };
}

export default async function JlptKanjiPage({ params }: JlptKanjiPageProps) {
  const { level } = await params;
  if (!isKanjiLevel(level)) {
    return null;
  }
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
        data={data}
        practiceHref={`/jlpt-kanji/${level}/practice`}
        cardsHref={`/jlpt-kanji/${level}/cards`}
        learnHref={`/jlpt-kanji/${level}/learn`}
      />
    </>
  );
}
