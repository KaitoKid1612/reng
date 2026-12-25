import { Presentation } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { slidePresenterPath } from "@/lib/class-sessions";
import { formatStudyDay } from "@/lib/study-days";

import type { ClassSession } from "@/lib/server/class-sessions";

interface TeachingPanelProps {
  classId: string;
  meetingUrl: string | null;
  latestSession: ClassSession | undefined;
  /** The version of the logged lesson the class uses now, which may be newer than the log's. */
  currentVersionId?: string;
  // Already worded for display, e.g. "Hôm nay, 19:30–21:00"; null without a timetable.
  nextSession: string | null;
}

// What a teacher needs when an online lesson starts sits above the reports: the Meet link and
// the slides of the class's own version, reopened where the last session stopped. Before any
// session is logged the teacher picks the lesson, since a class also holds question banks.
export function TeachingPanel({
  classId,
  meetingUrl,
  latestSession,
  currentVersionId,
  nextSession,
}: TeachingPanelProps) {
  const sessionLesson = latestSession?.lesson;
  // After "Cập nhật lên phiên bản mới" the class teaches the new version, so it resumes there.
  const resumeVersionId = currentVersionId ?? sessionLesson?.versionId;
  const resumeSlide = latestSession?.slideReached ?? 1;
  return (
    <section className="feature-panel session-panel" aria-labelledby="teaching-panel-title">
      <span className="today-first-icon" aria-hidden="true">
        <Presentation size={40} strokeWidth={1.5} />
      </span>
      <div>
        <h2 id="teaching-panel-title">Buổi dạy online</h2>
        <p className="small">
          {nextSession ? (
            <>
              Buổi tới: <strong>{nextSession}</strong>. <a href="#class-schedule">Sửa lịch</a>
            </>
          ) : (
            <>
              Chưa có lịch học. <a href="#class-schedule">Đặt lịch hằng tuần</a> để học viên thấy
              buổi tới.
            </>
          )}
        </p>
        {latestSession ? (
          <p className="small">
            Buổi gần nhất {formatStudyDay(latestSession.taughtOn)}
            {sessionLesson ? `: ${sessionLesson.title}` : ""}
            {latestSession.slideReached ? `, đến slide ${latestSession.slideReached}` : ""}
          </p>
        ) : (
          <p className="small">
            Sau mỗi buổi, ghi bài và slide đã dạy tới để lần sau mở lại đúng chỗ.
          </p>
        )}
        <div className="button-row">
          {meetingUrl ? (
            <a
              href={meetingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants()}
            >
              Mở Google Meet
            </a>
          ) : (
            <a href="#class-settings" className={buttonVariants({ variant: "outline" })}>
              Thêm link Google Meet
            </a>
          )}
          {sessionLesson ? (
            <Link
              href={slidePresenterPath(
                sessionLesson.id,
                resumeVersionId ?? sessionLesson.versionId,
                resumeSlide,
                classId,
              )}
              className={buttonVariants({ variant: meetingUrl ? "outline" : "default" })}
            >
              {resumeSlide > 1
                ? `Trình chiếu tiếp từ slide ${resumeSlide}`
                : `Trình chiếu “${sessionLesson.title}”`}
            </Link>
          ) : (
            <a href="#class-content" className={buttonVariants({ variant: "outline" })}>
              Chọn bài để trình chiếu
            </a>
          )}
          <a href="#class-sessions">Ghi buổi dạy</a>
        </div>
      </div>
    </section>
  );
}
