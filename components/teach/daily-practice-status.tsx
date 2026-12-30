import { dailySourceState, repeatsEveryDay } from "@/lib/daily-practice";

interface DailyPracticeStatusProps {
  size: number | null;
  pinnedLessonId: string | null;
  pinnedTitle: string | null;
  source: { lessonId: string; title: string; questionCount: number } | null;
  // Every open lesson is a mock exam, which only gives daily practice when picked.
  hasOnlyExams: boolean;
}

export function DailyPracticeStatus({
  size,
  pinnedLessonId,
  pinnedTitle,
  source,
  hasOnlyExams,
}: DailyPracticeStatusProps) {
  if (!source) {
    return (
      <p className="notice-panel" role="status">
        {hasOnlyExams
          ? "Lớp chỉ có đề thi đang mở, nên Reng chưa giao bài luyện. Thêm bài học, hoặc chọn một đề ở ô Lấy câu từ."
          : "Lớp chưa có bài đang mở có câu luyện tự chấm, nên Reng chưa giao được bài luyện. Thêm bài có câu hỏi vào lớp trước."}
      </p>
    );
  }
  const state = dailySourceState(pinnedLessonId, source.lessonId);
  const described = `“${source.title}” (${source.questionCount} câu luyện)`;
  return (
    <>
      {state === "automatic" && (
        <p className="small muted">
          Đang lấy câu tự động theo tiến độ của lớp: {described}. Reng chỉ sang bài tiếp khi có học
          viên bắt đầu học bài đó.
        </p>
      )}
      {state === "pinned" && (
        <p className="small muted">
          Đang lấy câu từ {described}, giữ nguyên khi bạn thêm bài mới vào lớp.
        </p>
      )}
      {state === "fallback" && (
        <p className="notice-panel" role="status">
          {pinnedTitle
            ? `Bài đã chọn “${pinnedTitle}” chưa mở hoặc chưa có câu luyện`
            : "Bài đã chọn không còn trong lớp"}
          , nên Reng tạm lấy từ {described}.
        </p>
      )}
      {repeatsEveryDay(source.questionCount, size) && (
        <p className="notice-panel" role="status">
          Bài nguồn chỉ có {source.questionCount} câu,{" "}
          {source.questionCount < (size ?? 0) ? `ít hơn ${size} câu` : "bằng số câu"} mỗi ngày: ngày
          nào học viên cũng gặp lại cả {source.questionCount} câu. Chọn bài có nhiều câu hơn hoặc
          giảm số câu mỗi ngày.
        </p>
      )}
    </>
  );
}
