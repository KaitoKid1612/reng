import Link from "next/link";

import { SubjectStudyNav } from "@/components/self-study/subject-study-nav";
import { buttonVariants } from "@/components/ui/button";
import { JlptVocabList } from "@/components/vocab/jlpt-vocab-list";
import { vocabTopicPages } from "@/lib/jlpt-list-pages";
import { VOCAB_LEVEL_LABELS, VOCAB_LEVELS } from "@/lib/jlpt-vocab";
import { VOCAB_LEVEL_DATA } from "@/lib/vocab-data";

import type { Metadata } from "next";
import type { VocabLevel } from "@/lib/jlpt-vocab";

interface JlptVocabPageProps {
  level: VocabLevel;
  topicId: string;
}

/** The title and description of a topic page; the first topic's page is the level's list. */
export function jlptVocabMetadata(level: VocabLevel, topicId: string): Metadata {
  const label = VOCAB_LEVEL_LABELS[level];
  const pages = vocabTopicPages(level);
  const page = pages.find((candidate) => candidate.id === topicId) ?? pages[0];
  if (page === pages[0]) {
    return {
      title: `Từ vựng ${label} theo chủ đề cho người Việt`,
      description: `Từ vựng JLPT ${label} chia theo chủ đề, kèm nghĩa, âm Hán Việt, câu ví dụ kiểu đề thi, từ gần nghĩa và luyện điền từ như phần Từ vựng của đề.`,
      alternates: { canonical: page.href },
    };
  }
  return {
    title: `Từ vựng ${label} chủ đề ${page.title} cho người Việt`,
    description: `${page.items.length} từ JLPT ${label} chủ đề ${page.title}, kèm nghĩa, âm Hán Việt, câu ví dụ kiểu đề thi và từ gần nghĩa.`,
    alternates: { canonical: page.href },
  };
}

// A level's word list at one topic: the heading and level switch stay the same on every topic.
export function JlptVocabPage({ level, topicId }: JlptVocabPageProps) {
  const data = VOCAB_LEVEL_DATA[level];
  const label = VOCAB_LEVEL_LABELS[level];
  return (
    <>
      <SubjectStudyNav subjectId="japanese" currentHref="/jlpt-vocab/n4" />
      <div className="page-heading">
        <div>
          <h1>Từ vựng {label} theo chủ đề</h1>
          <p>
            {data.items.length} từ, {data.groups.length} chủ đề.
          </p>
        </div>
        <Link href={`/jlpt-vocab/${level}/practice`} className={buttonVariants()}>
          Luyện từ vựng {label}
        </Link>
      </div>
      <nav className="kanji-level-switch" aria-label="Cấp độ">
        {VOCAB_LEVELS.map((item) => (
          <Link
            key={item}
            href={`/jlpt-vocab/${item}`}
            aria-current={item === level ? "page" : undefined}
          >
            Từ vựng {VOCAB_LEVEL_LABELS[item]}
          </Link>
        ))}
      </nav>
      <JlptVocabList
        level={level}
        topicId={topicId}
        practiceHref={`/jlpt-vocab/${level}/practice`}
      />
    </>
  );
}
