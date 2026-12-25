import { randomUUID } from "node:crypto";

import { BookOpenCheck, FilePen } from "lucide-react";
import Link from "next/link";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { UpcomingSession } from "@/components/classroom/upcoming-session";
import { StartChecklist } from "@/components/teach/start-checklist";
import { TeacherTodayPanel } from "@/components/teach/teacher-today";
import { TeacherClassRow } from "@/components/teach/teacher-class-row";
import { ArchiveLessonButton } from "@/components/teach/archive-lesson-button";
import { LessonCopyForm } from "@/components/teach/lesson-copy-form";
import { buttonVariants } from "@/components/ui/button";
import { IconChip } from "@/components/ui/icon-chip";
import { PagedList } from "@/components/ui/paged-list";
import { RowMenu } from "@/components/ui/row-menu";
import { filterManagedLessons, parseLessonFilters } from "@/lib/lesson-management";
import { courseGroupLabel } from "@/lib/lesson-order";
import { TEACHING_LANGUAGE_LABELS, teachingLanguageLabel } from "@/lib/teaching-language";
import { requireTeacher } from "@/lib/server/account";
import { listClassSchedules } from "@/lib/server/class-schedule";
import { getClassProgressFlags, listArchivedLessons } from "@/lib/server/lesson-usage";
import { buildStartSteps, showsStartSteps } from "@/lib/teaching-start";
import { buildTeacherToday } from "@/lib/teacher-today";
import { loadTeacherTodayActivity, toTeacherTodayClasses } from "@/lib/server/teacher-today";
import { listOwnedLessons, listTeacherClasses } from "@/lib/server/classes";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Giảng dạy" };

const LESSONS_PER_PAGE = 6;
const CLASSES_PER_PAGE = 6;

interface TeachPageProps {
  searchParams: Promise<{ q?: string; language?: string; status?: string }>;
}

// The list comes sorted by course, so consecutive lessons of one course form its group.
function groupByCourse<Lesson extends { courseId: string }>(lessons: readonly Lesson[]) {
  const groups: { courseId: string; lessons: Lesson[] }[] = [];
  for (const lesson of lessons) {
    const last = groups.at(-1);
    if (last?.courseId === lesson.courseId) {
      last.lessons.push(lesson);
    } else {
      groups.push({ courseId: lesson.courseId, lessons: [lesson] });
    }
  }
  return groups;
}

export default async function TeachPage({ searchParams }: TeachPageProps) {
  const filters = parseLessonFilters(await searchParams);
  const account = await requireTeacher("/teach");
  const now = new Date();
  const [classes, lessons, archivedLessons] = await Promise.all([
    listTeacherClasses(account.id),
    listOwnedLessons(account.id),
    listArchivedLessons(account.id),
  ]);
  // A self-study class never takes learners, so the start steps look at teaching classes only.
  const teachingClasses = classes.filter((item) => !item.self_study && item.active);
  const [schedules, flags, activity] = await Promise.all([
    listClassSchedules(classes.map((item) => item.id)),
    getClassProgressFlags(teachingClasses.map((item) => item.id)),
    loadTeacherTodayActivity(
      teachingClasses.map((item) => item.id),
      now,
    ),
  ]);
  const teacherToday = buildTeacherToday(
    { classes: toTeacherTodayClasses(teachingClasses, schedules), ...activity },
    now,
  );
  const firstClass = teachingClasses[0];
  const firstLesson = lessons[0];
  const firstPublished = lessons.find((lesson) => lesson.publishedVersionId) ?? firstLesson;
  const classPath = firstClass ? `/teach/classes/${firstClass.id}` : "/teach/classes";
  const progress = {
    classCount: teachingClasses.length,
    lessonCount: lessons.length,
    publishedLessonCount: lessons.filter((lesson) => lesson.publishedVersionId).length,
    hasClassLesson: flags.hasClassLesson,
    hasLearner: teachingClasses.some((item) => item.memberCount > 0),
    hasSchedule: teachingClasses.some((item) => (schedules.get(item.id)?.slots.length ?? 0) > 0),
    hasAssignment: flags.hasAssignment,
  };
  const startSteps = buildStartSteps(progress, {
    newClass: "/teach/classes",
    newLesson: "/teach/lessons/new",
    lesson: firstLesson ? `/teach/lessons/${firstLesson.id}/edit` : "/teach/lessons/new",
    classContent: firstPublished
      ? `/teach/lessons/${firstPublished.id}/edit`
      : "/teach/lessons/new",
    invite: firstClass ? `${classPath}#join-code` : classPath,
    schedule: firstClass ? `${classPath}#class-schedule` : classPath,
    assign: firstClass ? `${classPath}/assign` : classPath,
  });
  const visibleLessons = filterManagedLessons(lessons, filters);
  const hasActiveFilter =
    filters.query !== "" || filters.language !== "all" || filters.status !== "all";
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Giảng dạy</h1>
        </div>
        <div className="button-row">
          <Link href="/teach/classes" className={buttonVariants()}>
            Tạo lớp
          </Link>
          <Link href="/teach/lessons/new" className={buttonVariants({ variant: "outline" })}>
            Tạo bài mới
          </Link>
          <Link href="/teach/library" className={buttonVariants({ variant: "outline" })}>
            Bài được chia sẻ với tôi
          </Link>
        </div>
      </div>
      {showsStartSteps(progress, startSteps) && <StartChecklist steps={startSteps} />}
      {teachingClasses.length > 0 && (
        <TeacherTodayPanel today={teacherToday} assignPath={`${classPath}/assign`} />
      )}
      <section className="section-block" aria-labelledby="teacher-classes">
        <h2 id="teacher-classes">Lớp đang dạy</h2>
        {classes.length ? (
          <PagedList
            pageSize={CLASSES_PER_PAGE}
            unit="lớp"
            searchLabel="Tìm lớp"
            items={classes.map((item) => ({
              key: item.id,
              text: `${item.name} ${item.join_code}`,
              content: (
                <TeacherClassRow item={item}>
                  <UpcomingSession slots={schedules.get(item.id)?.slots ?? []} now={now} />
                </TeacherClassRow>
              ),
            }))}
          />
        ) : (
          <p>
            Chưa có lớp nào. <Link href="/teach/classes">Tạo lớp đầu tiên</Link> rồi gửi mã cho học
            viên.
          </p>
        )}
      </section>
      <section className="section-block" aria-labelledby="teacher-lessons">
        <h2 id="teacher-lessons">Bài học của tôi</h2>
        <p className="small lesson-import-link">
          <Link href="/teach/import-csv">Nhập từ vựng tiếng Nhật từ CSV/Excel</Link>
        </p>
        {lessons.length > 0 && (
          <details className="help-disclosure lesson-filter" open={hasActiveFilter}>
            <summary>Lọc bài học</summary>
            <form
              key={`${filters.query}:${filters.language}:${filters.status}`}
              action="/teach"
              method="get"
              className="form-card"
            >
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="lesson-search">Tìm bài học theo tên</label>
                  <input
                    id="lesson-search"
                    name="q"
                    type="search"
                    maxLength={160}
                    defaultValue={filters.query}
                  />
                </div>
                <div className="field">
                  <label htmlFor="lesson-language-filter">Ngôn ngữ bài học</label>
                  <select
                    id="lesson-language-filter"
                    name="language"
                    defaultValue={filters.language}
                  >
                    <option value="all">Tất cả ngôn ngữ</option>
                    {Object.entries(TEACHING_LANGUAGE_LABELS).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="lesson-status-filter">Trạng thái bài học</label>
                  <select id="lesson-status-filter" name="status" defaultValue={filters.status}>
                    <option value="all">Tất cả trạng thái</option>
                    <option value="draft">Chỉ có bản nháp</option>
                    <option value="published">Đã có bản xuất bản</option>
                  </select>
                </div>
              </div>
              <div className="button-row">
                <button type="submit" className={buttonVariants({ variant: "outline" })}>
                  Lọc bài học
                </button>
                <Link href="/teach">Xóa bộ lọc</Link>
              </div>
            </form>
          </details>
        )}
        {hasActiveFilter && (
          <p role="status" className="small muted">
            Hiển thị {visibleLessons.length} / {lessons.length} bài học.
          </p>
        )}
        {visibleLessons.length ? (
          groupByCourse(visibleLessons).map((group, index) => (
            <details
              key={group.courseId}
              className="collapse-card lesson-group"
              open={index === 0 || hasActiveFilter}
            >
              <summary>
                <h3 className="lesson-group-title">{courseGroupLabel(group.courseId)}</h3>
                <span className="item-meta">{group.lessons.length} bài</span>
              </summary>
              <PagedList
                pageSize={LESSONS_PER_PAGE}
                unit="bài"
                searchLabel="Tìm bài"
                items={group.lessons.map((lesson) => ({
                  key: lesson.id,
                  text: lesson.title,
                  content: (
                    <>
                      <div className="row-name">
                        <IconChip
                          icon={lesson.publishedVersionId ? BookOpenCheck : FilePen}
                          tint={lesson.publishedVersionId ? "leaf" : "bell"}
                        />
                        <div>
                          <h4>{lesson.title}</h4>
                          <p className="item-meta">
                            {teachingLanguageLabel(lesson.languageTag)} ·{" "}
                            {lesson.publishedVersionId && lesson.versions[0]
                              ? "Đã xuất bản"
                              : "Chỉ có bản nháp"}
                          </p>
                          {lesson.copyAttribution && (
                            <p className="item-meta">{lesson.copyAttribution}</p>
                          )}
                        </div>
                      </div>
                      <div className="button-row">
                        <Link
                          href={`/teach/lessons/${lesson.id}/edit`}
                          className={buttonVariants({ variant: "outline" })}
                        >
                          Soạn bài
                        </Link>
                        {lesson.publishedVersionId && (
                          <Link
                            href={`/lessons/${lesson.id}/slide?version=${lesson.publishedVersionId}#1`}
                          >
                            Trình chiếu
                          </Link>
                        )}
                        <RowMenu label={`Thao tác khác với ${lesson.title}`}>
                          {!lesson.copyAttribution && (
                            <Link href={`/teach/lessons/${lesson.id}/sharing`}>Chia sẻ</Link>
                          )}
                          <LessonCopyForm
                            source={{ kind: "own", lessonId: lesson.id }}
                            requestId={randomUUID()}
                            label="Tạo bản sao"
                            variant="link"
                          />
                          <ArchiveLessonButton lessonId={lesson.id} title={lesson.title} />
                        </RowMenu>
                      </div>
                    </>
                  ),
                }))}
              />
            </details>
          ))
        ) : (
          <p className="muted">
            {lessons.length
              ? "Không có bài phù hợp bộ lọc. Thử đổi điều kiện hoặc xóa bộ lọc."
              : "Chưa có bài nào. Chọn Tạo bài mới để soạn bài của bạn."}
          </p>
        )}
        {archivedLessons.length > 0 && (
          <details className="older-assignments">
            <summary>Bài đã lưu trữ ({archivedLessons.length})</summary>
            <ul className="item-list">
              {archivedLessons.map((lesson) => (
                <li key={lesson.id}>
                  <span>{lesson.title}</span>
                  <ArchiveLessonButton lessonId={lesson.id} title={lesson.title} isArchived />
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>
      <nav className="page-more-links" aria-label="Liên kết khác">
        <Link href="/settings/notifications" className={buttonVariants({ variant: "ghost" })}>
          Email tóm tắt lớp
        </Link>
        <Link href="/classes" className={buttonVariants({ variant: "ghost" })}>
          Lớp đang học
        </Link>
        <Link href="/guide#teacher-title" className={buttonVariants({ variant: "ghost" })}>
          Hướng dẫn sử dụng
        </Link>
        <Link href="/settings/account" className={buttonVariants({ variant: "ghost" })}>
          Tài khoản
        </Link>
        <SignOutButton />
      </nav>
    </>
  );
}
