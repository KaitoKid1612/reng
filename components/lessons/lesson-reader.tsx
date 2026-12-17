import Link from "next/link";

import { AudioStatus } from "@/components/audio-provider";
import { buttonVariants } from "@/components/ui/button";
import { PageTabPanel, PageTabs } from "@/components/ui/page-tabs";
import { PagedList } from "@/components/ui/paged-list";
import { GrammarExplain } from "@/components/lessons/grammar-explain";
import { JapaneseText } from "@/components/lessons/japanese-text";
import { LessonProgressButton } from "@/components/lessons/lesson-progress-button";
import { PronunciationButton } from "@/components/lessons/pronunciation-button";
import { SpeakerAvatar } from "@/components/lessons/speaker-avatar";
import { VocabPicture } from "@/components/lessons/vocab-picture";
import { dialogueSides } from "@/lib/characters";
import { toPlainJapanese, toSpeechText } from "@/lib/japanese-text";
import { extractKanjiWords } from "@/lib/kanji-practice";

import type { PublicLesson, PublicSlide } from "@/lib/lesson-schema";

const WORDS_PER_PAGE = 20;

interface LessonReaderProps {
  lesson: PublicLesson;
  progress: { completedAt: string | null } | null;
  /** The class the reader came from; its page is the way back. */
  classId?: string;
}

interface ReaderTableProps {
  slide: Extract<PublicSlide, { type: "table" }>;
}

// Drill answers stay folded so learners can test themselves before looking.
function ReaderTable({ slide }: ReaderTableProps) {
  const answerColumn = slide.revealLastColumn ? slide.columns.length - 1 : -1;
  return (
    <div
      className="table-scroll"
      role="region"
      aria-label={toPlainJapanese(slide.title)}
      tabIndex={0}
    >
      <table className="reader-table">
        <thead>
          <tr>
            {slide.columns.map((column, index) => (
              <th key={index} scope="col">
                <JapaneseText text={column} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {slide.rows.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((cell, cellIndex) => (
                <td key={cellIndex}>
                  {cellIndex === answerColumn ? (
                    <details>
                      <summary>Xem câu mẫu</summary>
                      <JapaneseText text={cell} />
                    </details>
                  ) : (
                    <JapaneseText text={cell} />
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface ReaderDialogueProps {
  slide: Extract<PublicSlide, { type: "dialogue" }>;
  lessonId: string;
}

// Chat bubbles with the first speaker on the left, the second on the right.
function ReaderDialogue({ slide, lessonId }: ReaderDialogueProps) {
  const sides = dialogueSides(slide.lines.map((line) => line.speaker));
  return (
    <ol className="dialogue-list dialogue-bubbles">
      {slide.lines.map((line, index) => (
        <li key={index} data-side={sides[index]}>
          <span className="dialogue-person">
            <SpeakerAvatar speaker={line.speaker} />
            <span className="dialogue-speaker">
              <JapaneseText text={line.speaker} />
            </span>
          </span>
          <div className="dialogue-bubble">
            <p lang="ja" className="japanese-text">
              <JapaneseText text={line.jp} />
            </p>
            <p>
              <JapaneseText text={line.vi} />
            </p>
          </div>
          <PronunciationButton
            id={`${lessonId}:${slide.id}:${index}`}
            text={toSpeechText(line.jp)}
            label={toPlainJapanese(line.jp)}
            audio={null}
          />
        </li>
      ))}
    </ol>
  );
}

export function LessonReader({ lesson, progress, classId }: LessonReaderProps) {
  const listeningCount = lesson.content.questions.filter(
    (question) => question.type === "listen" || question.type === "dictation",
  ).length;
  const kanjiCount = extractKanjiWords(lesson.content.vocab).length;
  const hasPictures = lesson.content.vocab.some((item) => item.image);
  const dialogues = lesson.content.slides.filter((slide) => slide.type === "dialogue");
  const tables = lesson.content.slides.filter((slide) => slide.type === "table");
  // A question bank or an exam has questions but nothing to read: no empty sections and no
  // "read" button for it.
  const hasReading =
    lesson.content.vocab.length > 0 ||
    lesson.content.grammar.length > 0 ||
    dialogues.length > 0 ||
    tables.length > 0;
  const tabs = [
    { id: "tu-vung", label: "Từ vựng", count: lesson.content.vocab.length },
    { id: "mau-cau", label: "Mẫu câu", count: lesson.content.grammar.length },
    { id: "hoi-thoai", label: "Hội thoại", count: dialogues.length },
    { id: "bang-luyen-tap", label: "Bảng và luyện tập", count: tables.length },
  ].filter((tab) => tab.count > 0);
  return (
    <article className="lesson-reader">
      <div className="page-heading">
        <div>
          <p lang="ja" className="lesson-japanese-title">
            {lesson.titleJa}
          </p>
          <h1>
            <JapaneseText text={lesson.title} />
          </h1>
          <p>
            <JapaneseText text={lesson.summary} />
          </p>
        </div>
        <Link
          href={`/lessons/${lesson.lessonId}/slide?version=${lesson.id}`}
          className={buttonVariants()}
        >
          Xem slide
        </Link>
      </div>
      {lesson.isSample && (
        <p className="sample-notice">Bài mẫu đang chờ giáo viên duyệt nội dung và phát âm.</p>
      )}
      <AudioStatus idleMessage="Bấm Nghe cạnh từ hoặc câu để nghe đọc mẫu." />
      {!hasReading && (
        <p className="notice-panel">
          Bài này chỉ gồm câu hỏi ôn tập, không có phần đọc. Bạn sẽ gặp các câu này trong bài luyện
          tập hằng ngày, bài tập và đề thi thử của lớp.
        </p>
      )}
      {hasReading && (
        // One part at a time: a lesson with 90 words and 8 patterns is 30 phone screens in one column.
        <PageTabs label="Phần của bài" tabs={tabs}>
          <PageTabPanel id="tu-vung">
            {lesson.content.vocab.length > 0 && (
              <section aria-labelledby="vocabulary-title">
                <h2 id="vocabulary-title" className="visually-hidden">
                  Từ vựng
                </h2>
                <PagedList
                  className={hasPictures ? "vocabulary-list has-pictures" : "vocabulary-list"}
                  pageSize={WORDS_PER_PAGE}
                  unit="từ"
                  searchLabel="Tìm từ hoặc nghĩa"
                  items={lesson.content.vocab.map((item) => ({
                    key: item.id,
                    text: `${item.kanji ?? ""} ${item.jp} ${item.romaji} ${item.vi}`,
                    content: (
                      <>
                        {hasPictures && (
                          <span className="vocab-picture-cell">
                            <VocabPicture src={item.image} size={44} />
                          </span>
                        )}
                        <div>
                          <span className="japanese-text" lang="ja">
                            {item.kanji || item.jp}
                          </span>
                          {item.kanji && item.kanji !== item.jp && (
                            <span className="reading-text" lang="ja">
                              {item.jp}
                            </span>
                          )}
                          <span className="small muted">{item.romaji}</span>
                        </div>
                        <span>
                          <JapaneseText text={item.vi} />
                          {item.note && (
                            <span className="vocab-note small muted">
                              <JapaneseText text={item.note} />
                            </span>
                          )}
                        </span>
                        <PronunciationButton
                          id={`${lesson.lessonId}:${item.id}`}
                          text={toSpeechText(item.jp)}
                          label={item.romaji}
                          audio={item.audio}
                        />
                      </>
                    ),
                  }))}
                />
              </section>
            )}
          </PageTabPanel>
          <PageTabPanel id="mau-cau">
            {lesson.content.grammar.length > 0 && (
              <section aria-labelledby="grammar-title">
                <h2 id="grammar-title" className="visually-hidden">
                  Mẫu câu
                </h2>
                {lesson.content.grammar.map((grammar, position) => (
                  <details
                    className="grammar-block reader-fold"
                    id={grammar.id}
                    key={grammar.id}
                    open={position === 0}
                  >
                    <summary>
                      <h3 lang="ja" className="japanese-text">
                        <JapaneseText text={grammar.pattern} />
                      </h3>
                      <p>
                        <strong>
                          <JapaneseText text={grammar.vi} />
                        </strong>
                      </p>
                    </summary>
                    <GrammarExplain text={grammar.explain} />
                    {grammar.examples.map((example, index) => (
                      <div key={`${grammar.id}-${index}`} className="example-block">
                        <p lang="ja" className="japanese-text">
                          <JapaneseText text={example.jp} />
                        </p>
                        <p>
                          <JapaneseText text={example.vi} />
                        </p>
                        <PronunciationButton
                          id={`${lesson.lessonId}:${grammar.id}:${index}`}
                          text={toSpeechText(example.jp)}
                          label={toPlainJapanese(example.jp)}
                          audio={example.audio}
                        />
                      </div>
                    ))}
                    {grammar.viMistake && (
                      <p className="grammar-caution">
                        <strong>Dễ nhầm:</strong> <JapaneseText text={grammar.viMistake} />
                      </p>
                    )}
                  </details>
                ))}
              </section>
            )}
          </PageTabPanel>
          <PageTabPanel id="hoi-thoai">
            {dialogues.length > 0 && (
              <section aria-labelledby="dialogue-title">
                <h2 id="dialogue-title" className="visually-hidden">
                  Hội thoại
                </h2>
                {dialogues.map((slide, position) => (
                  <details
                    key={slide.id}
                    className="grammar-block reader-fold"
                    open={position === 0}
                  >
                    <summary>
                      <h3>
                        <JapaneseText text={slide.title} />
                      </h3>
                    </summary>
                    <ReaderDialogue slide={slide} lessonId={lesson.lessonId} />
                  </details>
                ))}
              </section>
            )}
          </PageTabPanel>
          <PageTabPanel id="bang-luyen-tap">
            {tables.length > 0 && (
              <section aria-labelledby="table-title">
                <h2 id="table-title" className="visually-hidden">
                  Bảng và luyện tập
                </h2>
                {tables.map((slide, position) => (
                  <details
                    key={slide.id}
                    className="grammar-block reader-fold"
                    open={position === 0}
                  >
                    <summary>
                      <h3>
                        <JapaneseText text={slide.title} />
                      </h3>
                    </summary>
                    <ReaderTable slide={slide} />
                  </details>
                ))}
              </section>
            )}
          </PageTabPanel>
        </PageTabs>
      )}
      {progress && hasReading && (
        <LessonProgressButton
          lessonId={lesson.lessonId}
          versionId={lesson.id}
          completedAt={progress.completedAt}
        />
      )}
      <div className="button-row">
        <Link
          href={`/lessons/${lesson.lessonId}/slide?version=${lesson.id}`}
          className={buttonVariants()}
        >
          Ôn lại bằng slide
        </Link>
        {lesson.content.vocab.length > 0 && (
          <Link
            href={`/vocabulary/${lesson.lessonId}?version=${lesson.id}`}
            className={buttonVariants({ variant: "outline" })}
          >
            Flashcard từ vựng
          </Link>
        )}
        {listeningCount > 0 && (
          <Link
            href={`/listening/${lesson.lessonId}?version=${lesson.id}`}
            className={buttonVariants({ variant: "outline" })}
          >
            Luyện nghe ({listeningCount} câu)
          </Link>
        )}
        {kanjiCount > 0 && (
          <Link
            href={`/kanji/${lesson.lessonId}?version=${lesson.id}`}
            className={buttonVariants({ variant: "outline" })}
          >
            Luyện kanji ({kanjiCount} từ)
          </Link>
        )}
        {/* A class learner goes back to the class; only a guest browses the public catalog. */}
        {classId && (
          <Link href={`/classes/${classId}`} className={buttonVariants({ variant: "outline" })}>
            Về lớp
          </Link>
        )}
        {!classId && progress && (
          <Link href="/classes" className={buttonVariants({ variant: "outline" })}>
            Lớp của tôi
          </Link>
        )}
        {!classId && !progress && (
          <Link href="/lessons" className={buttonVariants({ variant: "outline" })}>
            Các bài học
          </Link>
        )}
      </div>
    </article>
  );
}
