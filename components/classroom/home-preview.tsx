import { CircleCheck, Layers, Video } from "lucide-react";

import { StudyStamp } from "@/components/ui/study-stamp";

import type { CSSProperties } from "react";

const TASKS = [
  // The score card covers this row's end, so its tick alone says it is done.
  { icon: CircleCheck, name: "Bài tập buổi 12", detail: null, isDone: true },
  { icon: Layers, name: "Ôn 15 thẻ đến hạn", detail: "5 phút", isDone: false },
  { icon: Video, name: "Buổi 13 qua Google Meet", detail: "19:30", isDone: false },
] as const;

const WEEK = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] as const;
// Monday to Thursday; the last stamp of the four is today's, pressed as the page opens.
const STUDIED_DAYS = 4;
const SCORE = 90;

/**
 * What a learner sees on a school day, drawn with the app's own parts and sample data. It is a
 * picture: nothing in it can be used, and no subject shows, so it suits every class.
 */
export function HomePreview() {
  return (
    <div
      className="home-preview"
      role="img"
      aria-label="Ví dụ một ngày của học viên: đã nộp bài tập, còn 15 thẻ cần ôn, tối có buổi học, bốn ngày học liên tiếp và bài mới nhất đúng 9 trên 10 câu."
    >
      <div className="preview-day">
        <p className="preview-title">Hôm nay học gì</p>
        <ul className="preview-tasks">
          {TASKS.map((task) => (
            <li key={task.name} data-done={task.isDone}>
              <task.icon size={20} />
              <span>{task.name}</span>
              {task.detail && <span className="preview-detail">{task.detail}</span>}
            </li>
          ))}
        </ul>
        <p className="streak-days">
          <strong>{STUDIED_DAYS}</strong> ngày học liên tiếp
        </p>
        <ol className="stamp-week">
          {WEEK.map((day, index) => (
            <li key={day} data-state={index < STUDIED_DAYS ? "studied" : "future"}>
              <span className="stamp-day">{day}</span>
              <span className="stamp-square">{index < STUDIED_DAYS && <StudyStamp />}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="preview-score">
        <div className="score-ring" style={{ "--score": SCORE } as CSSProperties}>
          <span>{SCORE}%</span>
        </div>
        <p>9/10 câu đúng</p>
      </div>
    </div>
  );
}
