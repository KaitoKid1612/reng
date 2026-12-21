import Link from "next/link";

import { KanjiPractice } from "@/components/kanji/kanji-practice";
import { SubjectStudyNav } from "@/components/self-study/subject-study-nav";
import { buttonVariants } from "@/components/ui/button";
import {
  isKanjiLevel,
  KANJI_LEVEL_LABELS,
  KANJI_LEVELS,
  practiceWordsOf,
  radicalForms,
} from "@/lib/jlpt-kanji";
import { kanjiGroupPage, kanjiRadicalPath } from "@/lib/jlpt-list-pages";
import { KANJI_LEVEL_DATA, KANJI_LOOKALIKES, KANJI_RADICALS } from "@/lib/kanji-data";

import type { Metadata } from "next";

interface PracticePageProps {
  params: Promise<{ level: string }>;
  searchParams: Promise<{ group?: string | string[]; radical?: string | string[] }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return KANJI_LEVELS.map((level) => ({ level }));
}

export async function generateMetadata({ params }: PracticePageProps): Promise<Metadata> {
  const { level } = await params;
  const label = isKanjiLevel(level) ? KANJI_LEVEL_LABELS[level] : "";
  return {
    title: `Luyện kanji ${label} theo dạng đề JLPT`,
    description: `Luyện đọc và viết kanji ${label} theo từng nhóm: nhìn từ gõ cách đọc, chọn kanji đúng, chọn nghĩa tiếng Việt.`,
    alternates: { canonical: `/jlpt-kanji/${level}/practice` },
  };
}

export default async function JlptKanjiPracticePage({ params, searchParams }: PracticePageProps) {
  const { level } = await params;
  if (!isKanjiLevel(level)) {
    return null;
  }
  const { group: groupParam, radical: radicalParam } = await searchParams;
  const data = KANJI_LEVEL_DATA[level];
  const group = data.groups.find((item) => item.id === groupParam);
  // From the "Theo bộ" view: the kanji of one radical, when the level has any.
  const radicalNumber = Number(radicalParam);
  const radical =
    !group && data.items.some((item) => item.radical === radicalNumber)
      ? KANJI_RADICALS.get(radicalNumber)
      : undefined;
  const label = KANJI_LEVEL_LABELS[level];
  const base = `/jlpt-kanji/${level}/practice`;
  const words = practiceWordsOf(data, group?.id, KANJI_LOOKALIKES, radical?.number);
  let scope = "tất cả các nhóm";
  if (group) {
    scope = group.title;
  } else if (radical) {
    scope = `bộ ${radical.name} ${radicalForms(radical)}`;
  }
  let backHref = `/jlpt-kanji/${level}`;
  if (group) {
    backHref = kanjiGroupPage(level, group.id)?.href ?? backHref;
  } else if (radical) {
    backHref = kanjiRadicalPath(level, radical.number);
  }
  return (
    <>
      <SubjectStudyNav subjectId="japanese" currentHref="/jlpt-kanji/n5" />
      <div className="page-heading">
        <div>
          <h1>
            Luyện kanji {label}: {scope}
          </h1>
          <p>
            Mặc định là hai dạng giống phần chữ Hán của đề JLPT: chọn cách đọc trong bốn cách gần
            giống nhau (<span lang="ja">もんだい1</span>: đục hay trong, có trường âm hay không, có{" "}
            <span lang="ja">っ</span> hay không) và chọn mặt chữ trong các chữ trông giống nhau (
            <span lang="ja">もんだい2</span>). Bật thêm Đọc chữ để tự gõ cách đọc. {words.length}{" "}
            từ.
          </p>
        </div>
        <Link href={backHref} className={buttonVariants({ variant: "outline" })}>
          Xem mẹo nhớ
        </Link>
      </div>
      <nav className="kanji-group-nav" aria-label="Chọn nhóm để luyện">
        <ul>
          <li>
            <Link href={base} aria-current={group || radical ? undefined : "page"}>
              Tất cả
            </Link>
          </li>
          {data.groups.map((item) => (
            <li key={item.id}>
              <Link
                href={`${base}?group=${item.id}`}
                aria-current={item.id === group?.id ? "page" : undefined}
              >
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <KanjiPractice
        key={group?.id ?? (radical ? `radical-${radical.number}` : "all")}
        words={words}
        lang="ja"
        defaultKinds={["readingChoice", "written"]}
      />
    </>
  );
}
