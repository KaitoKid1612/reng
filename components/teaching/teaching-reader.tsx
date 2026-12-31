import Link from "next/link";

import { AudioStatus } from "@/components/audio-provider";
import { LessonNextSteps } from "@/components/lessons/lesson-next-steps";
import { LessonProgressButton } from "@/components/lessons/lesson-progress-button";
import { PronunciationButton } from "@/components/lessons/pronunciation-button";
import { buttonVariants } from "@/components/ui/button";
import { PageTabPanel, PageTabs } from "@/components/ui/page-tabs";
import { PagedList } from "@/components/ui/paged-list";
import { extractHanziWords } from "@/lib/kanji-practice";
import { LANGUAGE_LABELS } from "@/lib/teaching-content";

import type { PublicTeachingLesson } from "@/lib/teaching-content";

// Each word carries its example sentence, so a page holds half as many as the Japanese list.
const WORDS_PER_PAGE = 10;

interface TeachingReaderProps {
  lesson: PublicTeachingLesson;
  progress: { completedAt: string | null } | null;
  // The editor preview has no published version yet, so version links are hidden.
  isPreview?: boolean;
  /** The class the reader came from; its page is the way back. */
  classId?: string;
}

export function TeachingReader({
  lesson,
  progress,
  isPreview = false,
  classId,
}: TeachingReaderProps) {
  const { context, objectives, vocab, grammar, dialogue } = lesson.content;
  const slideHref = `/lessons/${lesson.lessonId}/slide?version=${lesson.id}`;
  const hanziCount = extractHanziWords(vocab, context.languageTag).length;
  const tabs = [
    { id: "tu-vung", label: "Từ vựng", count: vocab.length },
    { id: "mau-cau", label: "Mẫu câu", count: grammar.length },
    { id: "hoi-thoai", label: "Hội thoại", count: dialogue.length },
  ].filter((tab) => tab.count > 0);
  return (
    <article className="lesson-reader">
      <div className="page-heading">
        <div>
          <p className="lesson-language">{LANGUAGE_LABELS[context.languageTag]}</p>
          <h1>{lesson.title}</h1>
        </div>
        {!isPreview && (
          <Link href={slideHref} className={buttonVariants()}>
            Xem slide
          </Link>
        )}
      </div>
      <AudioStatus idleMessage="Bấm Nghe cạnh từ hoặc câu để nghe đọc mẫu." />
      <section aria-labelledby="objectives-title">
        <h2 id="objectives-title">Mục tiêu buổi học</h2>
        <ul className="lesson-objectives">
          {objectives.map((objective, index) => (
            <li key={index}>{objective}</li>
          ))}
        </ul>
      </section>
      {tabs.length > 0 && (
        <PageTabs label="Phần của bài" tabs={tabs}>
          <PageTabPanel id="tu-vung">
            {vocab.length > 0 && (
              <section aria-labelledby="vocabulary-title">
                <h2 id="vocabulary-title" className="visually-hidden">
                  Từ vựng
                </h2>
                <PagedList
                  className="vocabulary-list"
                  pageSize={WORDS_PER_PAGE}
                  unit="từ"
                  searchLabel="Tìm từ hoặc nghĩa"
                  items={vocab.map((item) => ({
                    key: item.id,
                    text: `${item.text} ${item.reading} ${item.meaning}`,
                    content: (
                      <>
                        <div>
                          <span lang={context.languageTag} className="chinese-text">
                            {item.text}
                          </span>
                          {item.reading && <span className="pinyin-text">{item.reading}</span>}
                        </div>
                        <span>{item.meaning}</span>
                        <PronunciationButton
                          id={`${lesson.lessonId}:${item.id}`}
                          text={item.text}
                          label={item.reading || item.text}
                          audio={item.audio}
                          locale={context.locale}
                        />
                        {item.examples.map((example, index) => (
                          <div key={index} className="word-example">
                            <p lang={context.languageTag} className="chinese-text">
                              {example.text}
                            </p>
                            {example.reading && <p className="pinyin-text">{example.reading}</p>}
                            <p>{example.meaning}</p>
                          </div>
                        ))}
                      </>
                    ),
                  }))}
                />
              </section>
            )}
          </PageTabPanel>
          <PageTabPanel id="mau-cau">
            {grammar.length > 0 && (
              <section aria-labelledby="grammar-title">
                <h2 id="grammar-title" className="visually-hidden">
                  Mẫu câu
                </h2>
                {grammar.map((item) => (
                  <article className="grammar-block" id={item.id} key={item.id}>
                    <h3 lang={context.languageTag} className="chinese-text mixed-text">
                      {item.pattern}
                    </h3>
                    <p>
                      <strong>{item.meaning}</strong>
                    </p>
                    {item.explain && <p>{item.explain}</p>}
                    <div className="grammar-examples">
                      {item.examples.map((example, index) => (
                        <div key={index} className="example-block">
                          <p lang={context.languageTag} className="chinese-text">
                            {example.text}
                          </p>
                          {example.reading && <p className="pinyin-text">{example.reading}</p>}
                          <p>{example.meaning}</p>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </section>
            )}
          </PageTabPanel>
          <PageTabPanel id="hoi-thoai">
            {dialogue.length > 0 && (
              <section aria-labelledby="dialogue-title">
                <h2 id="dialogue-title" className="visually-hidden">
                  Hội thoại
                </h2>
                <ol className="dialogue-list">
                  {dialogue.map((line) => (
                    <li key={line.id}>
                      <span className="dialogue-speaker">{line.speaker}</span>
                      <div>
                        <p lang={context.languageTag} className="chinese-text">
                          {line.text}
                        </p>
                        {line.reading && <p className="pinyin-text">{line.reading}</p>}
                        <p>{line.meaning}</p>
                      </div>
                      <PronunciationButton
                        id={`${lesson.lessonId}:${line.id}`}
                        text={line.text}
                        label={line.reading || line.text}
                        audio={line.audio}
                        locale={context.locale}
                      />
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </PageTabPanel>
        </PageTabs>
      )}
      {progress && (
        <LessonProgressButton
          lessonId={lesson.lessonId}
          versionId={lesson.id}
          completedAt={progress.completedAt}
        />
      )}
      {!isPreview && (
        <LessonNextSteps
          lessonId={lesson.lessonId}
          versionId={lesson.id}
          hasVocab={vocab.length > 0}
          characterLabel={hanziCount > 0 ? `Luyện chữ Hán (${hanziCount} từ)` : null}
          back={
            classId
              ? { href: `/classes/${classId}`, label: "Về lớp" }
              : { href: "/classes", label: "Lớp của tôi" }
          }
        />
      )}
    </article>
  );
}
