"use client";

import { useActionState, useState } from "react";

import { dailyPracticeAction } from "@/app/actions/classes";
import { ActionFeedback } from "@/components/teach/action-feedback";
import { Button } from "@/components/ui/button";
import { dailyPracticeSizeOptions } from "@/lib/daily-practice";
import { JLPT_LEVELS } from "@/lib/jlpt";
import {
  DAILY_FORMAT_LABELS,
  DAILY_FORMATS,
  JLPT_DAILY_LISTENING,
  jlptFullDailySize,
} from "@/lib/jlpt-parts";

import type { DailyFormat } from "@/lib/jlpt-parts";

interface DailyPracticeLessonOption {
  lessonId: string;
  title: string;
  isOpen: boolean;
}

interface DailyPracticeFormProps {
  classId: string;
  size: number | null;
  format: DailyFormat;
  listeningCount: number | null;
  availableListeningCount: number | null;
  lessonId: string | null;
  lessons: DailyPracticeLessonOption[];
  /** The JLPT layouts are for Japanese classes; other subjects keep the proportional split. */
  isJapanese: boolean;
}

export function DailyPracticeForm({
  classId,
  size,
  format,
  listeningCount,
  availableListeningCount,
  lessonId,
  lessons,
  isJapanese,
}: DailyPracticeFormProps) {
  const [state, action, isPending] = useActionState(dailyPracticeAction, {});
  // The size menu follows the layout picked but not yet saved, so a teacher can switch to an N3
  // layout and pick its 84 in one save. The size picked stays listed while the layout changes.
  const [picked, setPicked] = useState({ format, size, saved: `${format}:${size}` });
  if (picked.saved !== `${format}:${size}`) {
    setPicked({ format, size, saved: `${format}:${size}` });
  }
  return (
    <form
      action={action}
      className="form-card"
      onReset={() => setPicked({ format, size, saved: `${format}:${size}` })}
    >
      <input type="hidden" name="classId" value={classId} />
      {/* React resets the form after saving; a select only takes a new default when it is
          remounted, so each key follows the saved value. */}
      <div className="form-grid">
        <div className="field">
          <label htmlFor="daily-practice-size">Mỗi ngày tự giao</label>
          <select
            key={size ?? "off"}
            id="daily-practice-size"
            name="size"
            defaultValue={size ?? ""}
            onChange={(event) =>
              setPicked((current) => ({
                ...current,
                size: event.target.value ? Number(event.target.value) : null,
              }))
            }
          >
            <option value="">Tắt</option>
            {dailyPracticeSizeOptions(picked.format, size, picked.size).map((count) => (
              <option key={count} value={count}>
                {count} câu{fullTestNote(count)}
              </option>
            ))}
          </select>
        </div>
        {isJapanese || format !== "balanced" ? (
          <div className="field">
            <label htmlFor="daily-practice-format">Cách chia câu</label>
            <select
              key={format}
              id="daily-practice-format"
              name="format"
              defaultValue={format}
              onChange={(event) => {
                const next = DAILY_FORMATS.find((value) => value === event.target.value);
                if (next) {
                  setPicked((current) => ({ ...current, format: next }));
                }
              }}
            >
              {DAILY_FORMATS.map((value) => (
                <option key={value} value={value}>
                  {DAILY_FORMAT_LABELS[value]}
                </option>
              ))}
            </select>
            <p className="muted">
              Theo cấu trúc đề: mỗi ngày đủ các もんだい theo thứ tự của đề thật, phần nghe ở cuối.
              Cần ngân hàng ôn soạn sẵn theo từng もんだい (do quản trị viên Reng nạp).
            </p>
          </div>
        ) : (
          <input type="hidden" name="format" value={format} />
        )}
        <div className="field">
          <label htmlFor="daily-listening-count">Số câu nghe mỗi ngày</label>
          {/* Empty keeps the class's rule from before the count existed: listening questions in
              proportion to the source lesson. Saving size or source must not switch it to 0. */}
          <select
            key={listeningCount ?? "unset"}
            id="daily-listening-count"
            name="listeningCount"
            defaultValue={listeningCount ?? ""}
          >
            <option value="">Theo tỉ lệ của bài</option>
            {Array.from({ length: 11 }, (_, count) => (
              <option key={count} value={count}>
                {count} câu nghe
              </option>
            ))}
          </select>
          <p className="muted">
            Câu nghe nằm trong tổng số câu mỗi ngày; câu nghe cần có sẵn audio.
          </p>
          {availableListeningCount !== null && (
            <p className="muted" role="status">
              Nguồn bài đang sử dụng có {availableListeningCount} câu nghe.
              {listeningCount !== null && listeningCount > availableListeningCount
                ? " Bài nguồn chưa đủ số câu nghe bạn chọn: Reng bù bằng câu thường cho đến khi có thêm câu nghe."
                : ""}
            </p>
          )}
        </div>
        <div className="field">
          <label htmlFor="daily-practice-lesson">Lấy câu từ</label>
          <select
            key={lessonId ?? "auto"}
            id="daily-practice-lesson"
            name="lessonId"
            defaultValue={lessonId ?? ""}
          >
            <option value="">Tự động: bài mới nhất đã mở có câu hỏi</option>
            {lessons.map((lesson) => (
              <option key={lesson.lessonId} value={lesson.lessonId}>
                {lesson.title}
                {lesson.isOpen ? "" : " (chưa mở)"}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="button-row">
        <Button type="submit" name="operation" value="save" disabled={isPending}>
          Lưu
        </Button>
        <Button
          type="submit"
          name="operation"
          value="today"
          variant="outline"
          disabled={isPending || !size}
        >
          Giao bài hôm nay ngay
        </Button>
      </div>
      <ActionFeedback state={state} />
    </form>
  );
}

// The full sizes say what they hold, since 53, 67 and 84 look arbitrary beside 60 and 70.
function fullTestNote(count: number) {
  const level = JLPT_LEVELS.find((item) => jlptFullDailySize(item) === count);
  return level ? ` (đủ đề ${level} + ${JLPT_DAILY_LISTENING} câu nghe)` : "";
}
