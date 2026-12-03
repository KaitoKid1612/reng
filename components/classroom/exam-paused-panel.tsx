import { Pause } from "lucide-react";

import { ResumeAttemptButton } from "@/components/classroom/resume-attempt-button";
import { formatExamClock, JLPT_SECTION_SHORT_LABELS } from "@/lib/jlpt";
import { formatStudyDateTime } from "@/lib/study-days";

import type { PausedExamSummary } from "@/lib/exam-pause";

interface ExamPausedPanelProps {
  submissionId: string;
  pausedAt: string;
  summary: PausedExamSummary;
  /** The class's closing time, which keeps running while the exam waits; null when there is none. */
  closesAt: string | null;
}

// The page of an exam whose clock the learner stopped. Its questions are not on the page: the clock
// is stopped, so nothing of the exam is shown until it runs again.
export function ExamPausedPanel({
  submissionId,
  pausedAt,
  summary,
  closesAt,
}: ExamPausedPanelProps) {
  const { section, listening } = summary;
  let listeningNote: string | null = null;
  if (listening) {
    if (listening.nextPosition === null) {
      listeningNote = "Phần nghe đã phát hết. Làm tiếp để kiểm tra lại đáp án rồi nộp bài.";
    } else if (listening.hasStarted) {
      listeningNote = `Làm tiếp thì phần nghe phát tiếp từ câu ${listening.nextPosition}. Câu đang nghe dở lúc dừng được nghe lại từ đầu.`;
    } else {
      listeningNote = `Làm tiếp thì phần nghe bắt đầu phát từ câu ${listening.nextPosition}, nên chuẩn bị tai nghe trước khi bấm.`;
    }
  }
  return (
    <section className="form-card exam-paused" aria-labelledby="exam-paused-title">
      <h2 id="exam-paused-title">
        <Pause size={20} aria-hidden="true" />
        Đề đang tạm dừng
      </h2>
      <p>
        Đồng hồ dừng từ {formatStudyDateTime(pausedAt)}. Câu hỏi được ẩn cho tới khi bạn làm tiếp;
        đáp án đã làm vẫn được giữ.
      </p>
      <dl className="exam-paused-facts">
        {section && (
          <>
            <div className="exam-paused-wide">
              <dt>Đang ở</dt>
              <dd>
                Phần {section.index + 1}/{section.count}:{" "}
                {JLPT_SECTION_SHORT_LABELS[section.section]}
              </dd>
            </div>
            <div>
              <dt>Còn lại của phần này</dt>
              <dd>{formatExamClock(section.leftMs)}</dd>
            </div>
          </>
        )}
        <div>
          <dt>Còn lại của cả đề</dt>
          <dd>{formatExamClock(summary.totalLeftMs)}</dd>
        </div>
        <div>
          <dt>Đã trả lời</dt>
          <dd>
            {summary.answeredCount}/{summary.questionCount} câu
          </dd>
        </div>
      </dl>
      {listeningNote && <p>{listeningNote}</p>}
      <div className="exam-paused-resume">
        <ResumeAttemptButton submissionId={submissionId} />
      </div>
      {closesAt && (
        <p className="small muted">
          Giờ đóng đề {formatStudyDateTime(closesAt)} vẫn chạy khi tạm dừng: tới lúc đó mà chưa làm
          tiếp thì Reng tự nộp bài với các câu đã lưu.
        </p>
      )}
    </section>
  );
}
