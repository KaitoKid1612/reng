import Link from "next/link";

import { PronunciationButton } from "@/components/lessons/pronunciation-button";
import { GroupSwitcher } from "@/components/self-study/group-switcher";
import { SubjectStudyNav } from "@/components/self-study/subject-study-nav";
import { buttonVariants } from "@/components/ui/button";
import { PagedList } from "@/components/ui/paged-list";
import { VocabViewSwitch } from "@/components/vocab/vocab-view-switch";
import { HSK_VOCAB_PATH } from "@/lib/hsk-vocab";
import { HSK1_VOCAB, HSK1_VOCAB_PAGES } from "@/lib/hsk-vocab-data";

import type { HskWord } from "@/lib/hsk-vocab";
import type { Metadata } from "next";

const WORDS_PER_PAGE = 8;

interface HskVocabPageProps {
  lesson: number;
}

interface HskWordRowProps {
  item: HskWord;
}

export function hskVocabPage(lesson: number) {
  return HSK1_VOCAB_PAGES.find((page) => page.lesson === lesson);
}

export function hskVocabMetadata(lesson: number): Metadata {
  const page = hskVocabPage(lesson);
  if (!page || lesson === 1) {
    return {
      title: "300 từ vựng HSK 1 cho người Việt",
      description:
        "Đủ 300 từ HSK 1 theo đề cương mới, chia 15 bài: chữ Hán, pinyin, âm Hán Việt, nghĩa tiếng Việt và câu ví dụ, kèm bài luyện.",
      alternates: { canonical: HSK_VOCAB_PATH },
    };
  }
  return {
    title: `Từ vựng HSK 1 bài ${lesson}: ${page.title}`,
    description: `${page.items.length} từ HSK 1 bài ${lesson} (${page.title}), kèm pinyin, âm Hán Việt, nghĩa tiếng Việt và câu ví dụ.`,
    alternates: { canonical: page.href },
  };
}

function HskWordRow({ item }: HskWordRowProps) {
  return (
    <>
      <div className="vocab-head">
        <span className="vocab-word" lang="zh-Hans">
          {item.word}
        </span>
        <span className="vocab-reading" lang="zh-Latn-pinyin">
          {item.reading}
        </span>
        <PronunciationButton
          id={`hsk:${item.id}`}
          text={item.word}
          label={item.reading}
          audio={null}
          locale="zh-CN"
        />
      </div>
      <p className="vocab-meaning">{item.meaning}</p>
      <p className="vocab-tags">
        <span className="vocab-tag">Hán Việt: {item.hanViet}</span>
      </p>
      <div className="vocab-example">
        <p className="vocab-example-ja" lang="zh-Hans">
          {item.example.text}
        </p>
        <p className="small muted" lang="zh-Latn-pinyin">
          {item.example.reading}
        </p>
        <p className="vocab-example-vi">{item.example.meaning}</p>
      </div>
    </>
  );
}

export function HskVocabPage({ lesson }: HskVocabPageProps) {
  const page = hskVocabPage(lesson) ?? HSK1_VOCAB_PAGES[0];
  return (
    <>
      <SubjectStudyNav subjectId="chinese" currentHref={HSK_VOCAB_PATH} />
      <div className="page-heading">
        <div>
          <h1>Từ vựng HSK 1</h1>
          <p>
            {HSK1_VOCAB.items.length} từ, {HSK1_VOCAB_PAGES.length} bài.
          </p>
        </div>
        <Link href={`${HSK_VOCAB_PATH}/practice`} className={buttonVariants()}>
          Luyện từ vựng HSK 1
        </Link>
      </div>
      <VocabViewSwitch>
        <GroupSwitcher
          label="Bài"
          unit="từ"
          groupWord="Bài"
          groups={HSK1_VOCAB_PAGES.map((item) => ({
            id: item.id,
            title: `${item.lesson}. ${item.title}`,
            count: item.items.length,
            href: item.href,
          }))}
          activeId={page.id}
        >
          <section className="kanji-group" id={page.id} aria-labelledby={`${page.id}-title`}>
            <div className="kanji-group-head">
              <h2 id={`${page.id}-title`}>
                Bài {page.lesson}. {page.title}
              </h2>
              <span className="kanji-count">{page.items.length} từ</span>
              <Link
                href={`${HSK_VOCAB_PATH}/practice?lesson=${page.lesson}`}
                className="kanji-group-practice"
              >
                Luyện bài này
              </Link>
            </div>
            <PagedList
              className="vocab-list"
              pageSize={WORDS_PER_PAGE}
              unit="từ"
              searchLabel="Tìm từ trong bài"
              items={page.items.map((item) => ({
                key: item.id,
                text: `${item.word} ${item.reading} ${item.meaning} ${item.hanViet}`,
                id: `hsk-${item.id}`,
                className: "vocab-entry",
                content: <HskWordRow item={item} />,
              }))}
            />
          </section>
        </GroupSwitcher>
      </VocabViewSwitch>
    </>
  );
}
