import Link from "next/link";

import { ExamPrintList } from "@/components/exams/exam-print-list";
import { AddWholeTestForm, OpenExamForm, ReopenExamForm } from "@/components/exams/open-exam-form";
import { buttonVariants } from "@/components/ui/button";
import { examTitleFor, nextExamPrintId } from "@/lib/exam-library";
import { canPrintJlptExams } from "@/lib/exam-print";
import { describeJlptOutcome } from "@/lib/jlpt-history";
import { findJlptExamSet } from "@/lib/jlpt-exam-sets";
import { requireAccount } from "@/lib/server/account";
import { listTeacherClasses } from "@/lib/server/classes";
import { loadExamCenter } from "@/lib/server/exam-center";
import { formatStudyDateTime } from "@/lib/study-days";

import type { ExamSource } from "@/lib/exam-library";
import type { AddableTest, ExamRow, LibraryEntry } from "@/lib/server/exam-center";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Luyện đề JLPT" };
export const dynamic = "force-dynamic";

interface ExamsPageProps {
  searchParams: Promise<{ opened?: string; added?: string; error?: string }>;
}

const ERRORS: Record<string, string> = {
  already_open: "Đề này đã mở cho lớp.",
  no_exam_questions: "Bài này không còn ghép được đề. Tải lại trang.",
  not_found: "Chỉ giáo viên của lớp mở được đề.",
  not_japanese: "Chỉ lớp tiếng Nhật có thi thử JLPT.",
  invalid_items: "Bài nguồn vừa thay đổi. Tải lại trang rồi mở đề lại.",
  official_level: "Bài nguồn vừa thay đổi. Tải lại trang rồi mở đề lại.",
  already_added: "Đề này đã có trong thư viện của lớp.",
  test_archived: "Bạn đã lưu trữ bài của đề này. Khôi phục bài ở Bài học của tôi rồi thêm lại.",
  quota_exceeded: "Bạn đã có quá nhiều bài học. Lưu trữ bớt bài cũ rồi thêm lại.",
  failed: "Chưa mở được đề. Thử lại sau ít phút.",
};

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

interface LibraryRowProps {
  entry: LibraryEntry;
  classId: string;
  isSelfStudy: boolean;
  canPrint: boolean;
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

function LibraryRow({ entry, classId, isSelfStudy, canPrint }: LibraryRowProps) {
  const { source, opened } = entry;
  const isOpenOnce = source.kind !== "bank";
  const printId = canPrint ? printIdOf(source, classId) : null;
  return (
    <li className="exam-library-row">
      <div>
        <p className="exam-title">{examTitleFor(source, opened)}</p>
        {entry.isSourceOpen && !isSelfStudy && (
          <p className="small">Bài nguồn đang mở: học viên xem được câu và đáp án trong lúc thi.</p>
        )}
      </div>
      <div className="exam-library-actions">
        {printId && <Link href={`/exams/print/${encodeURIComponent(printId)}`}>Bản in</Link>}
        {isOpenOnce && opened > 0 && <span className="exam-library-opened">Đã mở cho lớp</span>}
        {!(isOpenOnce && opened) && (
          <OpenExamForm
            classId={classId}
            lessonId={source.lessonId}
            examSetId={source.kind === "fixed" ? source.setId : undefined}
          />
        )}
      </div>
    </li>
  );
}

interface AddableRowProps {
  test: AddableTest;
  classId: string;
  canPrint: boolean;
}

// A whole test that ships with Reng: the owner reads it in print first, then adds it.
function AddableRow({ test, classId, canPrint }: AddableRowProps) {
  return (
    <li className="exam-library-row">
      <p className="exam-title">{test.title}</p>
      <div className="exam-library-actions">
        {canPrint && <Link href={`/exams/print/${encodeURIComponent(test.setId)}`}>Bản in</Link>}
        <AddWholeTestForm classId={classId} setId={test.setId} />
      </div>
    </li>
  );
}

function libraryKey({ source }: LibraryEntry) {
  return source.kind === "fixed" ? `${source.lessonId}:${source.setId}` : source.lessonId;
}

export default async function ExamsPage({ searchParams }: ExamsPageProps) {
  const account = await requireAccount("/exams");
  const { opened, added, error } = await searchParams;
  const isTeacher = account.role === "teacher";
  const ownedClasses = isTeacher ? await listTeacherClasses(account.id) : [];
  const classes = await loadExamCenter(account.id, ownedClasses, new Date());
  const canPrint = canPrintJlptExams(account.role, ownedClasses);
  // The "opened" notice sits in the class that received the exam, where the page scrolls to;
  // at the top of a long page it would be out of sight.
  const openedClassId = opened
    ? classes.find((item) => item.exams.some((exam) => exam.assignmentId === opened))?.classId
    : undefined;
  const addedClassId = added
    ? classes.find((item) =>
        item.library.some(({ source }) => source.kind === "official" && source.setId === added),
      )?.classId
    : undefined;
  const openedNotice = (forLearner: boolean) => (
    <p className="notice-panel" role="status">
      {forLearner ? "Đã mở đề mới." : "Đã mở đề cho lớp."}
    </p>
  );
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Luyện đề JLPT</h1>
        </div>
      </div>
      {opened && !openedClassId && openedNotice(!isTeacher)}
      {error && (
        <p className="notice-panel" role="alert">
          {ERRORS[error] ?? ERRORS.failed}
        </p>
      )}
      {!classes.length && (
        <div className="empty-state">
          <h2>Chưa có đề nào</h2>
          <p>
            {isTeacher
              ? "Tạo một lớp tiếng Nhật, kể cả lớp tự học cho riêng bạn, để mở các đề có sẵn của Reng."
              : "Đề hiện ở đây khi giáo viên mở cho lớp tiếng Nhật của bạn."}
          </p>
          <div className="button-row">
            <Link href={isTeacher ? "/teach/classes" : "/classes"} className={buttonVariants()}>
              {isTeacher ? "Tạo lớp" : "Xem lớp của tôi"}
            </Link>
            <Link href="/self-study" className={buttonVariants({ variant: "outline" })}>
              Luyện kanji, từ vựng
            </Link>
          </div>
        </div>
      )}
      {classes.map((item) => (
        <section
          key={item.classId}
          className="exam-class"
          aria-labelledby={`exams-${item.classId}`}
        >
          <h2 id={`exams-${item.classId}`}>
            {item.className}
            {item.isSelfStudy && (
              <>
                {" "}
                <span className="exam-class-note">(lớp tự học)</span>
              </>
            )}
            {!item.isLearner && (
              <>
                {" "}
                <span className="exam-class-note">(lớp bạn dạy)</span>
              </>
            )}
          </h2>
          {item.classId === openedClassId && openedNotice(item.isLearner)}
          {item.classId === addedClassId && (
            <p className="notice-panel" role="status">
              Đã thêm đề vào thư viện của lớp. Bấm Mở đề này khi lớp sẵn sàng thi.
            </p>
          )}
          {item.exams.length > 0 ? (
            <table className="exam-table">
              <caption className="visually-hidden">Đề đã mở của lớp {item.className}</caption>
              <thead>
                <tr>
                  <th scope="col">Đề</th>
                  <th scope="col">Thời gian</th>
                  <th scope="col">Đóng lúc</th>
                  <th scope="col">{item.isLearner ? "Kết quả" : "Bài nộp"}</th>
                </tr>
              </thead>
              <tbody>
                {item.exams.map((exam) => (
                  <tr
                    key={exam.assignmentId}
                    id={`exam-${exam.assignmentId}`}
                    className={exam.assignmentId === opened ? "exam-row-new" : undefined}
                  >
                    <th scope="row" className="exam-title">
                      {exam.title}
                      {/* The owner's tools sit on their own line under the title, so a long
                          title never leaves "Mở lại" alone on a phone line. */}
                      {item.isOwner && (canPrint || canReopen(exam)) && (
                        <span className="exam-row-tools">
                          {/* The owner prints the very questions this exam gave the class. */}
                          {canPrint && (
                            <Link
                              href={`/exams/print/${exam.assignmentId}`}
                              className="exam-row-print"
                            >
                              Bản in
                            </Link>
                          )}
                          {/* The owner gives the same exam again; its earlier results stay. A
                              learner who still can take this one has no use for a second copy. */}
                          {canReopen(exam) && <ReopenExamForm assignmentId={exam.assignmentId} />}
                        </span>
                      )}
                    </th>
                    <td className="exam-meta">{exam.minutes} phút</td>
                    <td className="exam-meta">
                      {exam.dueAt ? (
                        <>
                          {/* The phone layout drops the header row, so the date names itself. */}
                          <span className="exam-due-label">Đóng lúc </span>
                          <span className="exam-date">{formatStudyDateTime(exam.dueAt)}</span>
                        </>
                      ) : (
                        "Không hạn"
                      )}
                    </td>
                    <td className="exam-result">
                      <ExamStatusCell exam={exam} classId={item.classId} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="muted">Lớp chưa mở đề nào.</p>
          )}
          {item.isOwner && (item.library.length > 0 || item.addable.length > 0) && (
            <>
              <h3>Thư viện đề của lớp</h3>
              {item.library.length === 0 && (
                <p className="muted">Thư viện chưa có đề. Thêm một đề có sẵn bên dưới.</p>
              )}
              <ul className="exam-library">
                {item.library.map((entry) => (
                  <LibraryRow
                    key={libraryKey(entry)}
                    entry={entry}
                    classId={item.classId}
                    isSelfStudy={item.isSelfStudy}
                    canPrint={canPrint}
                  />
                ))}
              </ul>
              {item.addable.length > 0 && (
                <details className="exam-library-add" open={item.library.length === 0}>
                  <summary>Thêm đề có sẵn của Reng ({item.addable.length} đề)</summary>
                  <ul className="exam-library">
                    {item.addable.map((test) => (
                      <AddableRow
                        key={test.setId}
                        test={test}
                        classId={item.classId}
                        canPrint={canPrint}
                      />
                    ))}
                  </ul>
                </details>
              )}
            </>
          )}
        </section>
      ))}
      {canPrint && <ExamPrintList />}
    </>
  );
}
