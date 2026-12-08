"use client";

import { startTransition, useActionState, useState } from "react";

import { publishJlptExamAction } from "@/app/actions/classes";
import { ActionFeedback } from "@/components/teach/action-feedback";
import { DateTimeField } from "@/components/teach/date-time-field";
import { Button } from "@/components/ui/button";
import {
  describeJlptStructureGap,
  JLPT_LEVELS,
  JLPT_PRESETS,
  JLPT_SECTION_LABELS,
  JLPT_SECTIONS,
  MAX_EXAM_MINUTES,
  MIN_EXAM_MINUTES,
  jlptExamMinutes,
  jlptTestSectionCounts,
  planJlptExam,
} from "@/lib/jlpt";

import type { JlptLevel, JlptSection } from "@/lib/jlpt";
import type { FormEvent } from "react";

export interface JlptExamLessonOption {
  lessonId: string;
  title: string;
  label: string;
  sections: Record<JlptSection, number>;
  // An official test (JLPT workbook) is given whole, at the level it was written for.
  officialLevel: JlptLevel | null;
  // The level most of its questions are tagged with: the level an exam from it opens at.
  taggedLevel: JlptLevel | null;
  // Levels at which the bank fills the real test part by part (85 questions for N4).
  fullTestLevels: JlptLevel[];
}

interface JlptExamFormProps {
  classId: string;
  lessons: JlptExamLessonOption[];
  defaultDueAt: string;
  defaultTitles: Record<JlptLevel, string>;
}

const SHORT_LABELS: Record<JlptSection, string> = {
  vocabulary: "chữ Hán – từ vựng",
  grammarReading: "ngữ pháp – đọc hiểu",
  listening: "nghe hiểu",
};

function classifiedCount(lesson: JlptExamLessonOption) {
  return JLPT_SECTIONS.reduce((total, section) => total + lesson.sections[section], 0);
}

// A whole test takes the official time of the sections it has; any other source the level's time.
function defaultMinutes(
  lesson: { officialLevel: JlptLevel | null; sections: Record<JlptSection, number> } | undefined,
  level: JlptLevel,
) {
  return lesson?.officialLevel
    ? jlptExamMinutes(level, lesson.sections)
    : JLPT_PRESETS[level].minutes;
}

export function JlptExamForm({ classId, lessons, defaultDueAt, defaultTitles }: JlptExamFormProps) {
  const [state, action, isPending] = useActionState(publishJlptExamAction, {});
  const typed = state.values;
  // The bank with the most questions that fit the exam's sections comes first.
  const bestLesson = [...lessons].sort((a, b) => classifiedCount(b) - classifiedCount(a))[0];
  // An official test sets its own level, so a page that opens on an N4 workbook starts at N4.
  const typedLevel = JLPT_LEVELS.find((item) => item === typed?.level);
  const [level, setLevel] = useState<JlptLevel>(
    typedLevel ?? bestLesson?.officialLevel ?? bestLesson?.taggedLevel ?? "N5",
  );
  const [chosenLessonId, setLessonId] = useState(typed?.lessonId ?? "");
  const [minutes, setMinutes] = useState(
    typed?.timeLimitMinutes ?? String(defaultMinutes(bestLesson, level)),
  );
  const [title, setTitle] = useState(
    typed?.title ?? (bestLesson?.officialLevel ? bestLesson.title : defaultTitles[level]),
  );
  const [feedbackPolicy, setFeedbackPolicy] = useState(typed?.feedbackPolicy ?? "after_submit");
  // The class's lessons change on this page (a bank added to the class above): a choice that is
  // not in the list any more, or none yet, falls back to the best bank.
  const lesson = lessons.find((item) => item.lessonId === chosenLessonId) ?? bestLesson;
  const lessonId = lesson?.lessonId ?? "";
  const isOfficial = Boolean(lesson?.officialLevel);
  let planned: Record<JlptSection, number> | null = null;
  if (lesson) {
    if (isOfficial) {
      planned = lesson.sections;
    } else if (lesson.fullTestLevels.includes(level)) {
      planned = jlptTestSectionCounts(level);
    } else {
      planned = planJlptExam(level, lesson.sections);
    }
  }
  const plannedTotal = planned
    ? JLPT_SECTIONS.reduce((total, section) => total + planned[section], 0)
    : 0;
  // A bank short of a part, or a test missing questions, gives an exam unlike the real one.
  const structureGap =
    planned && plannedTotal > 0 && planned.listening > 0
      ? describeJlptStructureGap(level, planned)
      : null;

  function handleLevelChange(next: JlptLevel) {
    // The preset time and the default title follow the level unless the teacher typed their own.
    if (minutes === String(defaultMinutes(lesson, level))) {
      setMinutes(String(defaultMinutes(lesson, next)));
    }
    if (title === defaultTitles[level]) {
      setTitle(defaultTitles[next]);
    }
    setLevel(next);
  }

  // An official test sets its own level and, unless the teacher typed a title, its own name.
  function handleLessonChange(nextId: string) {
    const next = lessons.find((item) => item.lessonId === nextId);
    const isDefaultTitle =
      title === defaultTitles[level] || lessons.some((item) => item.title === title);
    setLessonId(nextId);
    if (!next) {
      return;
    }
    const nextLevel = next.officialLevel ?? next.taggedLevel ?? level;
    if (minutes === String(defaultMinutes(lesson, level))) {
      setMinutes(String(defaultMinutes(next, nextLevel)));
    }
    if (isDefaultTitle) {
      setTitle(next.officialLevel ? next.title : defaultTitles[nextLevel]);
    }
    setLevel(nextLevel);
  }

  // A form action resets the form when it returns: the lesson select and level radios fell back
  // to their first values while the state kept the teacher's choice, so a second try after an
  // error sent another lesson than the form showed. A transition leaves the fields as they are.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => action(formData));
  }

  if (!lessons.length) {
    return (
      <p className="notice-panel">
        Lớp chưa có bài nào có câu luyện. Thêm ngân hàng ôn N5, N4 hoặc N3 vào lớp ở mục Nội dung
        lớp, rồi quay lại tạo đề.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="form-card">
      <input type="hidden" name="classId" value={classId} />
      <fieldset>
        <legend>Cấp độ</legend>
        <div className="option-row">
          {JLPT_LEVELS.map((item) => (
            <label key={item} className="choice-label">
              <input
                type="radio"
                name="level"
                value={item}
                checked={level === item}
                onChange={() => handleLevelChange(item)}
              />
              {item}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="jlpt-lesson">Lấy câu từ</label>
          <select
            id="jlpt-lesson"
            name="lessonId"
            value={lessonId}
            onChange={(event) => handleLessonChange(event.target.value)}
            required
          >
            {lessons.map((item) => (
              <option key={item.lessonId} value={item.lessonId}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="jlpt-title">Tên đề</label>
          <input
            id="jlpt-title"
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={160}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="jlpt-minutes">Thời gian làm bài (phút)</label>
          <input
            id="jlpt-minutes"
            name="timeLimitMinutes"
            type="number"
            min={MIN_EXAM_MINUTES}
            max={MAX_EXAM_MINUTES}
            value={minutes}
            onChange={(event) => setMinutes(event.target.value)}
            aria-describedby="jlpt-minutes-hint"
            required
          />
          <p id="jlpt-minutes-hint" className="small muted">
            Đề thật: N5 90 phút, N4 115 phút, N3 140 phút. Đồng hồ của mỗi học viên chạy từ lúc bấm
            Bắt đầu thi.
          </p>
        </div>
        <DateTimeField
          id="jlpt-due"
          name="dueAt"
          label="Mở đến"
          initialValue={typed?.dueAt || defaultDueAt}
          isRequired
          hint="Đề đóng lúc này: lượt đang làm tự nộp ở giờ đóng, nên học viên cần bắt đầu sớm để đủ thời gian làm bài."
        />
        <div className="field">
          <label htmlFor="jlpt-feedback">Công bố điểm và đáp án</label>
          <select
            id="jlpt-feedback"
            name="feedbackPolicy"
            value={feedbackPolicy}
            onChange={(event) => setFeedbackPolicy(event.target.value)}
          >
            <option value="after_submit">Ngay sau khi nộp</option>
            <option value="after_due">Sau hạn (cả lớp xem cùng lúc)</option>
          </select>
        </div>
      </div>
      {lesson && planned && (
        <div className="notice-panel" role="status">
          <p>
            {plannedTotal > 0
              ? `Đề gồm ${JLPT_SECTIONS.filter((section) => planned[section] > 0)
                  .map((section) => `${planned[section]} câu ${SHORT_LABELS[section]}`)
                  .join(", ")}: ${plannedTotal} câu, một lượt làm. ${
                  isOfficial
                    ? "Đề chính thức: lấy đủ mọi câu, đúng thứ tự trong sách."
                    : "Câu đã ra ở các đề trước của lớp được dùng sau cùng."
                }`
              : "Bài này chưa có câu nào xếp được vào phần thi JLPT. Chọn ngân hàng ôn N5 hoặc N4."}
          </p>
          {structureGap && (
            <p className="small">
              <strong>Không theo cấu trúc đề thật</strong> ({structureGap}): ngân hàng chưa đủ mọi
              dạng câu của đề {level}. Học viên vẫn làm được và thấy ghi chú này; điểm /180 chỉ để
              tham khảo.
            </p>
          )}
          {JLPT_SECTIONS.filter(
            (section) => !isOfficial && planned[section] < JLPT_PRESETS[level].quotas[section],
          ).map((section) => (
            <p key={section} className="small">
              {JLPT_SECTION_LABELS[section]}: bài chỉ có {lesson.sections[section]} câu, ít hơn{" "}
              {JLPT_PRESETS[level].quotas[section]} câu của đề {level}.
              {section === "listening" && planned.listening === 0
                ? " Không có câu nghe nên kết quả không ước tính được đỗ/trượt."
                : ""}
            </p>
          ))}
        </div>
      )}
      <div className="button-row">
        <Button type="submit" disabled={isPending || plannedTotal === 0}>
          {isPending ? "Đang tạo đề…" : "Giao đề thi thử"}
        </Button>
      </div>
      <ActionFeedback state={state} />
    </form>
  );
}
