import Link from "next/link";

import { JlptKanjiList } from "@/components/kanji/jlpt-kanji-list";
import { KanjiViewTabs } from "@/components/kanji/kanji-view-tabs";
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
  const asked = data.items.filter((item) => item.paper).length;
  return (
    <>
      <SubjectStudyNav subjectId="japanese" currentHref="/jlpt-kanji/n5" />
      <div className="page-heading">
        <div>
          <h1>Kanji {label} cho người Việt</h1>
          <p>
            {data.items.length} chữ, {data.groups.length} nhóm. Nhớ âm Hán Việt là đoán được nghĩa,
            nhiều chữ còn đoán được âm On (<span lang="ja">学</span> HỌC →{" "}
            <span lang="ja">がく</span>):{" "}
            <Link href="/jlpt-kanji/han-viet">xem quy luật đoán âm On</Link>.
          </p>
        </div>
        <div className="button-row">
          <Link href={`/jlpt-kanji/${level}/practice`} className={buttonVariants()}>
            Luyện kanji {label}
          </Link>
          <Link
            href={`/jlpt-kanji/${level}/cards`}
            className={buttonVariants({ variant: "outline" })}
          >
            Flashcard
          </Link>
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
      <p className="kanji-note">
        Thẻ <span className="kanji-paper-badge">Đã ra đề</span>: {asked} chữ hai đề mẫu chính thức
        (2012, 2018) đã hỏi.
      </p>
      <details className="kanji-about">
        <summary>Về danh sách này</summary>
        <p>
          Từ 2010, JLPT không công bố danh sách kanji chính thức; đây là các chữ thường dạy cho{" "}
          {label}
          {level === "n4" ? ", học sau 105 chữ N5" : ""}. Đề thi chỉ hỏi kanji trong phần Chữ và từ
          vựng: <span lang="ja">もんだい1</span> cho từ viết bằng kanji, chọn cách đọc;{" "}
          <span lang="ja">もんだい2</span> cho cách đọc, chọn kanji. Đề mẫu lấy từ jlpt.jp.
        </p>
      </details>
      <JlptKanjiList
        data={data}
        practiceHref={`/jlpt-kanji/${level}/practice`}
        cardsHref={`/jlpt-kanji/${level}/cards`}
      />
    </>
  );
}
