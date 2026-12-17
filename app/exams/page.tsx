import Link from "next/link";

import { ExamClassPanel } from "@/components/exams/exam-class-panel";
import { ExamPrintList } from "@/components/exams/exam-print-list";
import { ExamTabs } from "@/components/exams/exam-tabs";
import { buttonVariants } from "@/components/ui/button";
import { canPrintJlptExams } from "@/lib/exam-print";
import { requireAccount } from "@/lib/server/account";
import { listTeacherClasses } from "@/lib/server/classes";
import { loadExamCenter } from "@/lib/server/exam-center";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Luyện đề JLPT" };
export const dynamic = "force-dynamic";

interface ExamsPageProps {
  searchParams: Promise<{
    class?: string;
    view?: string;
    opened?: string;
    added?: string;
    error?: string;
  }>;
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

const PRINT_HREF = "/exams?view=print";

function classHref(classId: string) {
  return `/exams?class=${classId}`;
}

export default async function ExamsPage({ searchParams }: ExamsPageProps) {
  const account = await requireAccount("/exams");
  const { class: classId, view, opened, added, error } = await searchParams;
  const isTeacher = account.role === "teacher";
  const ownedClasses = isTeacher ? await listTeacherClasses(account.id) : [];
  const canPrint = canPrintJlptExams(account.role, ownedClasses);
  const isPrintView = canPrint && view === "print";
  const { tabs: classTabs, selected } = await loadExamCenter(
    account.id,
    ownedClasses,
    { classId, assignmentId: opened, isPrintView },
    new Date(),
  );
  const tabs = classTabs.map((tab) => ({
    href: classHref(tab.classId),
    label: tab.className,
    count: tab.toDo,
  }));
  if (canPrint) {
    tabs.push({ href: PRINT_HREF, label: "Bản in", count: 0 });
  }
  const currentHref = selected ? classHref(selected.classId) : PRINT_HREF;
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Luyện đề JLPT</h1>
        </div>
      </div>
      {error && (
        <p className="notice-panel" role="alert">
          {ERRORS[error] ?? ERRORS.failed}
        </p>
      )}
      {!classTabs.length && !isPrintView && (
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
      {tabs.length > 1 && <ExamTabs tabs={tabs} currentHref={currentHref} />}
      {selected && (
        <ExamClassPanel
          key={selected.classId}
          item={selected}
          canPrint={canPrint}
          opened={opened}
          added={added}
        />
      )}
      {isPrintView && <ExamPrintList />}
    </>
  );
}
