import Link from "next/link";

import { RemoveClassLessonButton } from "@/components/teach/remove-class-lesson-button";
import { PagedList } from "@/components/ui/paged-list";
import { slidePresenterPath } from "@/lib/class-sessions";
import { formatNearbyDateTime, formatStudyDay, toStudyDay } from "@/lib/study-days";

import type { ClassReportLesson } from "@/lib/server/reports";

const LESSONS_PER_PAGE = 8;

interface LessonOpeningProps {
  availableAt: string;
  now: Date;
}

/** An open lesson needs only its day; one still to open says exactly when. */
export function LessonOpening({ availableAt, now }: LessonOpeningProps) {
  return Date.parse(availableAt) <= now.getTime()
    ? `Đã mở từ ${formatStudyDay(toStudyDay(availableAt))}`
    : `Sẽ mở ${formatNearbyDateTime(availableAt, now)}`;
}

interface ClassLessonListProps {
  classId: string;
  now: Date;
  lessons: readonly ClassReportLesson[];
}

/** The lessons in the class, in class order, each at the version the class uses. */
export function ClassLessonList({ classId, now, lessons }: ClassLessonListProps) {
  if (!lessons.length) {
    return (
      <p className="muted">
        Chưa có bài học nào trong lớp; học viên chỉ thấy bài sau khi bạn thêm bài vào lớp.
      </p>
    );
  }
  return (
    <PagedList
      pageSize={LESSONS_PER_PAGE}
      unit="bài"
      searchLabel="Tìm bài trong lớp"
      items={lessons.map((lesson) => ({
        key: lesson.lessonId,
        text: `${lesson.orderNo}. ${lesson.title}`,
        content: (
          <>
            <div>
              <h3>
                {lesson.orderNo}. {lesson.title}
              </h3>
              <p className="item-meta">
                <LessonOpening availableAt={lesson.availableAt} now={now} />
              </p>
            </div>
            {/* The class's own version, which can differ from the newest published one. */}
            <div className="button-row">
              <Link href={slidePresenterPath(lesson.lessonId, lesson.versionId, 1, classId)}>
                Trình chiếu
              </Link>
              <Link href={`/lessons/${lesson.lessonId}?version=${lesson.versionId}`}>Đọc bài</Link>
              <RemoveClassLessonButton
                classId={classId}
                lessonId={lesson.lessonId}
                title={lesson.title}
              />
            </div>
          </>
        ),
      }))}
    />
  );
}
