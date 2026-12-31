import { randomUUID } from "node:crypto";

import Link from "next/link";

import { CreateLessonForm } from "@/components/editor/create-lesson-form";
import { StarterLessonForm } from "@/components/editor/starter-lesson-form";
import { CreateTeachingLessonForm } from "@/components/teaching/create-teaching-lesson-form";
import { buttonVariants } from "@/components/ui/button";
import { PageTabPanel, PageTabs } from "@/components/ui/page-tabs";
import { PagedList } from "@/components/ui/paged-list";
import { HSK1_STARTERS } from "@/lib/chinese-starters";
import { requireTeacher } from "@/lib/server/account";
import { listOwnedLessons, listTeacherClasses } from "@/lib/server/classes";
import {
  MINNA_STARTERS,
  N3_STARTERS,
  N4_REVIEW_STARTERS,
  N4_TIPS_STARTERS,
  starterFingerprint,
} from "@/lib/starter-lessons";

import type { ChineseStarter } from "@/lib/chinese-starters";
import type { StarterLesson } from "@/lib/starter-lessons";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tạo bài mới" };

const STARTERS_PER_PAGE = 9;

export default async function NewLessonPage() {
  const account = await requireTeacher("/teach/lessons/new");
  const [lessons, classes] = await Promise.all([
    listOwnedLessons(account.id),
    listTeacherClasses(account.id),
  ]);
  const nextOrder = lessons.length + 1;
  // A revisit can open the lesson already made from a starter instead of making a duplicate.
  const lessonByFingerprint = new Map(
    lessons.flatMap((lesson) =>
      lesson.creationFingerprint ? [[lesson.creationFingerprint, lesson] as const] : [],
    ),
  );
  const lessonFrom = (starter: { id: string }) =>
    lessonByFingerprint.get(starterFingerprint(starter));
  // A teacher of Chinese classes only starts on the Chinese lessons.
  const active = classes.filter((item) => item.active);
  const teachesOnlyChinese =
    active.length > 0 && active.every((item) => item.language_tag !== "ja-JP");
  const renderStarters = (starters: readonly (StarterLesson | ChineseStarter)[]) => (
    <PagedList
      className="starter-grid"
      pageSize={STARTERS_PER_PAGE}
      unit="bài mẫu"
      searchLabel="Tìm bài mẫu, ví dụ Bài 12"
      // A course is made in order, so the list opens at the first one not made yet.
      startKey={starters.find((starter) => !lessonFrom(starter))?.id}
      items={starters.map((starter) => {
        const { content } = starter.draft;
        const existing = lessonFrom(starter);
        return {
          key: starter.id,
          text: starter.draft.title,
          className: "starter-card",
          content: (
            <>
              <div>
                <h3>{starter.draft.title}</h3>
                <p className="item-meta">
                  {content.vocab.length > 0 && `${content.vocab.length} từ · `}
                  {content.grammar.length} mẫu câu · {content.slides.length} slide ·{" "}
                  {content.questions.length} câu luyện
                </p>
                {existing && <p className="item-meta">Bạn đã tạo “{existing.title}”</p>}
              </div>
              <div className="button-row">
                {existing && (
                  <Link
                    href={`/teach/lessons/${existing.id}/edit`}
                    className={buttonVariants({ variant: "outline" })}
                  >
                    Mở bài đã tạo
                  </Link>
                )}
                <StarterLessonForm
                  starterId={starter.id}
                  requestId={randomUUID()}
                  label={starter.buttonLabel}
                />
              </div>
            </>
          ),
        };
      })}
    />
  );
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Tạo bài mới</h1>
          <p className="muted">
            <Link href="/teach">Giảng dạy</Link> · Bài mới là bản nháp riêng; học viên chỉ thấy sau
            khi bạn xuất bản và giao cho lớp.
          </p>
        </div>
      </div>
      <PageTabs
        label="Chọn cách soạn bài"
        startTab={teachesOnlyChinese ? "hsk-1" : undefined}
        tabs={[
          { id: "minna", label: "Bài mẫu Minna", count: MINNA_STARTERS.length },
          { id: "ngu-phap-n4", label: "Tổng ôn ngữ pháp N4", count: N4_REVIEW_STARTERS.length },
          { id: "meo-thi-n4", label: "Mẹo học và thi N4", count: N4_TIPS_STARTERS.length },
          { id: "on-n3", label: "Ôn JLPT N3", count: N3_STARTERS.length },
          { id: "hsk-1", label: "Tiếng Trung HSK 1", count: HSK1_STARTERS.length },
          { id: "soan-tieng-nhat", label: "Soạn tiếng Nhật từ đầu" },
          { id: "soan-tieng-trung", label: "Soạn tiếng Trung" },
        ]}
      >
        <PageTabPanel id="minna">
          <section className="section-block" aria-labelledby="starter-lesson-title">
            <h2 id="starter-lesson-title" className="visually-hidden">
              Bắt đầu từ bài mẫu Minna no Nihongo
            </h2>
            {renderStarters(MINNA_STARTERS)}
          </section>
        </PageTabPanel>
        <PageTabPanel id="ngu-phap-n4">
          <section className="section-block" aria-labelledby="n4-review-title">
            <h2 id="n4-review-title" className="visually-hidden">
              Tổng ôn ngữ pháp JLPT N4
            </h2>
            {renderStarters(N4_REVIEW_STARTERS)}
          </section>
        </PageTabPanel>
        <PageTabPanel id="meo-thi-n4">
          <section className="section-block" aria-labelledby="n4-tips-title">
            <h2 id="n4-tips-title" className="visually-hidden">
              Mẹo học và thi JLPT N4
            </h2>
            {renderStarters(N4_TIPS_STARTERS)}
          </section>
        </PageTabPanel>
        <PageTabPanel id="on-n3">
          <section className="section-block" aria-labelledby="n3-starter-title">
            <h2 id="n3-starter-title" className="visually-hidden">
              Ôn JLPT N3 theo tuần
            </h2>
            {renderStarters(N3_STARTERS)}
          </section>
        </PageTabPanel>
        <PageTabPanel id="hsk-1">
          <section className="section-block" aria-labelledby="hsk1-starter-title">
            <h2 id="hsk1-starter-title" className="visually-hidden">
              Khoá tiếng Trung HSK 1
            </h2>
            {renderStarters(HSK1_STARTERS)}
          </section>
        </PageTabPanel>
        <PageTabPanel id="soan-tieng-nhat">
          <section className="section-block" aria-labelledby="detailed-lesson-title">
            <h2 id="detailed-lesson-title" className="visually-hidden">
              Soạn bài tiếng Nhật từ đầu
            </h2>
            <p className="small muted">
              Muốn làm bài tiếp theo nhanh hơn, dùng Tạo bản sao của một bài đã có ở trang Giảng
              dạy.
            </p>
            <CreateLessonForm suggestedOrder={nextOrder} />
          </section>
        </PageTabPanel>
        <PageTabPanel id="soan-tieng-trung">
          <section className="section-block" aria-labelledby="template-lesson-title">
            <h2 id="template-lesson-title" className="visually-hidden">
              Soạn bài tiếng Trung theo mẫu
            </h2>
            <p className="small muted">
              Bắt đầu từ một mục tiêu nhỏ; hệ thống dẫn từng bước và dựng slide từ nội dung bạn
              nhập.
            </p>
            <CreateTeachingLessonForm requestId={randomUUID()} suggestedOrder={nextOrder} />
          </section>
        </PageTabPanel>
      </PageTabs>
    </>
  );
}
