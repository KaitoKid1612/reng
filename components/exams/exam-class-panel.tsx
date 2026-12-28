import Link from "next/link";

import { AddWholeTestForm, OpenExamForm, ReopenExamForm } from "@/components/exams/open-exam-form";
import { buttonVariants } from "@/components/ui/button";
import { PagedList } from "@/components/ui/paged-list";
import { examTitleFor, nextExamPrintId } from "@/lib/exam-library";
import { findJlptExamSet } from "@/lib/jlpt-exam-sets";
import { describeJlptOutcome } from "@/lib/jlpt-history";
import { isExamToDo } from "@/lib/server/exam-center";
import { formatStudyDateTime } from "@/lib/study-days";

import type { ExamSource } from "@/lib/exam-library";
import type { ClassExams, ExamRow, LibraryEntry } from "@/lib/server/exam-center";

// Short pages: the exams a class opened, its library and the tests it can add are three lists, and
// the page shows them one below the other.
const EXAMS_PER_PAGE = 6;
const LIBRARY_PER_PAGE = 5;

function ExamStatusCell({ exam, classId }: { exam: ExamRow; classId: string }) {
  const status = exam.status;
  if (!status) {
    return (
      <Link href={`/teach/classes/${classId}`} className="exam-action">
        Xem bài nộp của lớp
      </Link>
    );
  }
  if (status.kind === "submitted") {
    if (!status.result) {
      return <span className="exam-status">Đã nộp, chờ công bố điểm</span>;
    }
    const estimate = status.result.estimate;
    // The score leads; the outcome and its reasons follow in smaller text, the link stays whole.
    return (
      <div className="exam-outcome">
        <p>
          {estimate ? (
            <strong className="exam-score">{estimate.total}/180</strong>
          ) : (
            <strong className="exam-score">
              Đúng {status.result.sections.reduce((sum, score) => sum + score.correct, 0)}/
              {status.result.sections.reduce((sum, score) => sum + score.total, 0)} câu
            </strong>
          )}
          <span className="exam-status">
            {describeJlptOutcome(estimate, status.result.sections)}
          </span>
        </p>
        <Link href={`/assignments/${exam.assignmentId}/results`} className="exam-action">
          Xem kết quả
        </Link>
      </div>
    );
  }
  if (status.kind === "closed") {
    return <span className="exam-status muted">Đề đã đóng</span>;
  }
  if (status.kind === "time-up") {
    return (
      <Link href={`/assignments/${exam.assignmentId}`} className="exam-action">
        Hết giờ, xem kết quả
      </Link>
    );
  }
  const isUnderWay = status.kind === "in-progress" || status.kind === "paused";
  const link = (
    <Link
      href={`/assignments/${exam.assignmentId}`}
      className={buttonVariants({ variant: isUnderWay ? "default" : "outline" })}
    >
      {isUnderWay ? "Làm tiếp" : "Làm đề"}
    </Link>
  );
  if (status.kind === "paused") {
    return (
      <div className="exam-outcome">
        <p>
          <span className="exam-status">Đang tạm dừng, đồng hồ chưa chạy</span>
        </p>
        {link}
      </div>
    );
  }
  return link;
}

// A class the user only teaches has no status: the teacher may reopen any exam for the class.
function canReopen(exam: ExamRow) {
  return !exam.status || ["submitted", "closed", "time-up"].includes(exam.status.kind);
}

interface ExamEntryProps {
  exam: ExamRow;
  classId: string;
  isOwner: boolean;
  canPrint: boolean;
}

function ExamEntry({ exam, classId, isOwner, canPrint }: ExamEntryProps) {
  return (
    <>
      <div className="exam-row-main">
        <p className="exam-title">{exam.title}</p>
        <p className="exam-meta">
          {exam.minutes} phút
          {exam.dueAt && ` · Đóng ${formatStudyDateTime(exam.dueAt)}`}
        </p>
        {isOwner && (canPrint || canReopen(exam)) && (
          <div className="exam-row-tools">
            {/* The owner prints the very questions this exam gave the class. */}
            {canPrint && (
              <Link href={`/exams/print/${exam.assignmentId}`} className="exam-row-print">
                Bản in
              </Link>
            )}
            {/* The owner gives the same exam again; its earlier results stay. A learner who still
                can take this one has no use for a second copy. */}
            {canReopen(exam) && <ReopenExamForm assignmentId={exam.assignmentId} />}
          </div>
        )}
      </div>
      <div className="exam-result">
        <ExamStatusCell exam={exam} classId={classId} />
      </div>
    </>
  );
}

// What a library row prints: a printable set (a fixed Reng exam, a workbook or supplied test), or
// else the exam the class would open next from the lesson, as "Mở đề này" composes it.
function printIdOf(source: ExamSource, classId: string) {
  if (source.kind === "fixed") {
    return source.setId;
  }
  return source.kind === "official" && source.setId && findJlptExamSet(source.setId)
    ? source.setId
    : nextExamPrintId(classId, source.lessonId);
}

interface LibraryRowProps {
  entry: LibraryEntry;
  classId: string;
  isSelfStudy: boolean;
  canPrint: boolean;
}

function LibraryRow({ entry, classId, isSelfStudy, canPrint }: LibraryRowProps) {
  const { source, opened } = entry;
  const printId = canPrint ? printIdOf(source, classId) : null;
  return (
    <>
      <div>
        <p className="exam-title">{examTitleFor(source, opened)}</p>
        {entry.isSourceOpen && !isSelfStudy && (
          <p>
            <span className="status-badge status-neutral">Bài nguồn đang mở</span>
          </p>
        )}
      </div>
      <div className="exam-library-actions">
        {printId && <Link href={`/exams/print/${encodeURIComponent(printId)}`}>Bản in</Link>}
        <OpenExamForm
          classId={classId}
          lessonId={source.lessonId}
          examSetId={source.kind === "fixed" ? source.setId : undefined}
        />
      </div>
    </>
  );
}

function libraryKey({ source }: LibraryEntry) {
  return source.kind === "fixed" ? `${source.lessonId}:${source.setId}` : source.lessonId;
}

// A whole test or a fixed Reng exam opens once: from then on it is among the opened exams, with its
// print link and "Mở lại", and the library offers only what is left to open.
function isLeftToOpen({ source, opened }: LibraryEntry) {
  return source.kind === "bank" || opened === 0;
}

function describeOwnClass(item: ClassExams) {
  if (item.isSelfStudy) {
    return "lớp tự học";
  }
  return item.isLearner ? null : "lớp bạn dạy";
}

interface ExamClassPanelProps {
  item: ClassExams;
  canPrint: boolean;
  // The exam or whole test this class has just received, from the address.
  opened?: string;
  added?: string;
}

/** One class on "Luyện đề": its opened exams and, for the owner, what it can still open. */
export function ExamClassPanel({ item, canPrint, opened, added }: ExamClassPanelProps) {
  const exams = [
    ...item.exams.filter(isExamToDo),
    ...item.exams.filter((exam) => !isExamToDo(exam)),
  ];
  const library = item.library.filter(isLeftToOpen);
  const hasOpened = exams.some((exam) => exam.assignmentId === opened);
  const addedEntry = added
    ? item.library.find(({ source }) => source.kind === "official" && source.setId === added)
    : undefined;
  const note = describeOwnClass(item);
  return (
    <section className="exam-class" aria-labelledby={`exams-${item.classId}`}>
      <h2 id={`exams-${item.classId}`}>
        {item.className}
        {note && (
          <>
            {" "}
            <span className="exam-class-note">· {note}</span>
          </>
        )}
      </h2>
      {/* The notice sits in the class that received the exam, right under its name. */}
      {hasOpened && (
        <p className="notice-panel" role="status">
          {item.isLearner ? "Đã mở đề mới." : "Đã mở đề cho lớp."}
        </p>
      )}
      {addedEntry && (
        <p className="notice-panel" role="status">
          Đã thêm đề vào thư viện của lớp. Bấm Mở đề này khi lớp sẵn sàng thi.
        </p>
      )}
      {exams.length > 0 ? (
        <PagedList
          // A new exam shows its own page of the list, whatever page was open before.
          key={`exams-${opened}`}
          startKey={opened}
          className="exam-list"
          items={exams.map((exam) => ({
            key: exam.assignmentId,
            id: `exam-${exam.assignmentId}`,
            className: exam.assignmentId === opened ? "exam-row exam-row-new" : "exam-row",
            text: exam.title,
            content: (
              <ExamEntry
                exam={exam}
                classId={item.classId}
                isOwner={item.isOwner}
                canPrint={canPrint}
              />
            ),
          }))}
          pageSize={EXAMS_PER_PAGE}
          unit="đề"
          searchLabel="Tìm đề đã mở"
        />
      ) : (
        <p className="muted">Lớp chưa mở đề nào.</p>
      )}
      {item.isOwner && (library.length > 0 || item.addable.length > 0) && (
        <>
          <h3>Thư viện đề của lớp</h3>
          {!item.isSelfStudy && library.some((entry) => entry.isSourceOpen) && (
            <p className="exam-library-note small muted">
              Bài nguồn đang mở: học viên xem được câu và đáp án trong lúc thi.
            </p>
          )}
          {library.length > 0 && (
            <PagedList
              key={`library-${added}`}
              startKey={addedEntry && libraryKey(addedEntry)}
              className="exam-library"
              items={library.map((entry) => ({
                key: libraryKey(entry),
                className: "exam-library-row",
                text: examTitleFor(entry.source, entry.opened),
                content: (
                  <LibraryRow
                    entry={entry}
                    classId={item.classId}
                    isSelfStudy={item.isSelfStudy}
                    canPrint={canPrint}
                  />
                ),
              }))}
              pageSize={LIBRARY_PER_PAGE}
              unit="đề"
              searchLabel="Tìm đề trong thư viện"
            />
          )}
          {item.addable.length > 0 && (
            <details className="exam-library-add" open={item.library.length === 0}>
              <summary>Thêm đề có sẵn của Reng</summary>
              <PagedList
                className="exam-library"
                items={item.addable.map((test) => ({
                  key: test.setId,
                  className: "exam-library-row",
                  text: test.title,
                  content: (
                    <>
                      {/* The owner reads a test in print first, then adds it. */}
                      <p className="exam-title">{test.title}</p>
                      <div className="exam-library-actions">
                        {canPrint && (
                          <Link href={`/exams/print/${encodeURIComponent(test.setId)}`}>
                            Bản in
                          </Link>
                        )}
                        <AddWholeTestForm classId={item.classId} setId={test.setId} />
                      </div>
                    </>
                  ),
                }))}
                pageSize={LIBRARY_PER_PAGE}
                unit="đề"
                searchLabel="Tìm đề, ví dụ N4 2025"
              />
            </details>
          )}
        </>
      )}
    </section>
  );
}
