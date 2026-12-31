import Link from "next/link";

import { SubjectStudyNav } from "@/components/self-study/subject-study-nav";
import { buttonVariants } from "@/components/ui/button";
import { HskVocabPractice } from "@/components/vocab/hsk-vocab-practice";
import { HSK_VOCAB_PATH } from "@/lib/hsk-vocab";
import { HSK1_VOCAB, HSK1_VOCAB_PAGES } from "@/lib/hsk-vocab-data";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Luyện từ vựng HSK 1",
  description:
    "Luyện 300 từ HSK 1 theo từng bài: chọn nghĩa tiếng Việt, chọn chữ Hán theo nghĩa, chọn pinyin đúng thanh điệu.",
  alternates: { canonical: `${HSK_VOCAB_PATH}/practice` },
};

interface HskVocabPracticePageProps {
  searchParams: Promise<{ lesson?: string | string[] }>;
}

export default async function HskVocabPracticePage({ searchParams }: HskVocabPracticePageProps) {
  const { lesson } = await searchParams;
  const page = HSK1_VOCAB_PAGES.find((item) => String(item.lesson) === lesson);
  const items = page?.items ?? HSK1_VOCAB.items;
  const base = `${HSK_VOCAB_PATH}/practice`;
  return (
    <>
      <SubjectStudyNav subjectId="chinese" currentHref={HSK_VOCAB_PATH} />
      <div className="page-heading">
        <div>
          <h1>Luyện từ vựng HSK 1: {page ? `bài ${page.lesson}` : "tất cả bài"}</h1>
          <p>{items.length} từ.</p>
        </div>
        <Link
          href={page?.href ?? HSK_VOCAB_PATH}
          className={buttonVariants({ variant: "outline" })}
        >
          Xem danh sách từ
        </Link>
      </div>
      <nav className="kanji-group-nav" aria-label="Chọn bài để luyện">
        <ul>
          <li>
            <Link href={base} aria-current={page ? undefined : "page"}>
              Tất cả
            </Link>
          </li>
          {HSK1_VOCAB_PAGES.map((item) => (
            <li key={item.id}>
              <Link
                href={`${base}?lesson=${item.lesson}`}
                aria-current={item.id === page?.id ? "page" : undefined}
              >
                {item.lesson}. {item.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <HskVocabPractice key={page?.id ?? "all"} items={items} pool={HSK1_VOCAB.items} />
    </>
  );
}
