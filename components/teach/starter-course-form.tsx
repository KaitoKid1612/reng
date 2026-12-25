"use client";

import { useActionState } from "react";

import { addStarterCourseAction } from "@/app/actions/classes";
import { ActionFeedback } from "@/components/teach/action-feedback";
import { DateTimeField } from "@/components/teach/date-time-field";
import { Button } from "@/components/ui/button";
import { submitKeepingFields } from "@/components/ui/submit-keeping-fields";

export interface StarterCourseChoice {
  courseId: string;
  label: string;
  total: number;
  inClass: number;
}

interface StarterCourseFormProps {
  classId: string;
  courses: StarterCourseChoice[];
  defaultCourseId: string;
  defaultStartsAt: string;
}

export function StarterCourseForm({
  classId,
  courses,
  defaultCourseId,
  defaultStartsAt,
}: StarterCourseFormProps) {
  const [state, action, isPending] = useActionState(addStarterCourseAction, {});
  return (
    <form
      action={action}
      onSubmit={submitKeepingFields(action)}
      className="form-card"
      aria-labelledby="starter-course-title"
    >
      <h3 id="starter-course-title">Thêm cả khoá từ bài mẫu</h3>
      <p className="small muted">
        Reng tạo các bài còn thiếu từ mẫu, xuất bản rồi đưa cả khoá vào lớp theo đúng thứ tự. Bài
        bạn đã tạo từ mẫu được dùng lại; bài đã có trong lớp giữ nguyên thứ tự và giờ mở.
      </p>
      <input type="hidden" name="classId" value={classId} />
      <div className="form-grid">
        <div className="field">
          <label htmlFor="starter-course">Khoá học</label>
          <select id="starter-course" name="courseId" defaultValue={defaultCourseId}>
            {courses.map((course) => (
              <option key={course.courseId} value={course.courseId}>
                {course.label} — {course.total} bài
                {course.inClass > 0 ? ` (lớp đã có ${course.inClass})` : ""}
              </option>
            ))}
          </select>
        </div>
        <DateTimeField
          id="starter-course-start"
          name="startsAt"
          label="Bài đầu mở từ"
          initialValue={defaultStartsAt}
          isRequired
        />
        <div className="field">
          <label htmlFor="starter-course-spacing">Các bài sau mở</label>
          <select id="starter-course-spacing" name="spacingDays" defaultValue="0">
            <option value="0">Cùng lúc với bài đầu</option>
            <option value="1">Mỗi ngày một bài</option>
            <option value="7">Mỗi tuần một bài</option>
          </select>
        </div>
      </div>
      <ActionFeedback state={state} />
      <Button type="submit" disabled={isPending}>
        {isPending ? "Đang thêm bài…" : "Thêm cả khoá vào lớp"}
      </Button>
    </form>
  );
}
