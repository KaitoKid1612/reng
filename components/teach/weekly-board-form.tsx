"use client";

import { useActionState } from "react";

import { weeklyBoardAction } from "@/app/actions/weekly-board";
import { ActionFeedback } from "@/components/teach/action-feedback";
import { Button } from "@/components/ui/button";

interface WeeklyBoardFormProps {
  classId: string;
  isOnBoard: boolean;
}

/** Puts the class on, or takes it off, the weekly board shared by the teacher's classes. */
export function WeeklyBoardForm({ classId, isOnBoard }: WeeklyBoardFormProps) {
  const [state, action, isPending] = useActionState(weeklyBoardAction, {});
  return (
    <form action={action} className="form-card" aria-labelledby="weekly-board-title">
      <h3 id="weekly-board-title">Bảng xếp hạng tuần</h3>
      <ul className="text-points small muted">
        <li>Các lớp bạn bật mục này xếp hạng chung theo số câu đúng từ thứ Hai đến Chủ nhật.</li>
        <li>Mỗi bài tính lượt có điểm cao nhất.</li>
        <li>Học viên thấy họ tên và điểm của nhau ở trang Tiến độ, và tự ẩn mình được.</li>
      </ul>
      <input type="hidden" name="classId" value={classId} />
      <label className="choice-label">
        <input type="checkbox" name="enabled" defaultChecked={isOnBoard} />
        Đưa lớp này vào bảng tuần chung
      </label>
      <ActionFeedback state={state} />
      <Button type="submit" variant="outline" disabled={isPending}>
        {isPending ? "Đang lưu…" : "Lưu bảng tuần"}
      </Button>
    </form>
  );
}
