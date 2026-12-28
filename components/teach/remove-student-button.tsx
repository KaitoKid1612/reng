"use client";

import { useActionState, useState } from "react";

import { removeStudentAction } from "@/app/actions/classes";
import { ActionFeedback } from "@/components/teach/action-feedback";
import { Button } from "@/components/ui/button";

interface RemoveStudentButtonProps {
  classId: string;
  studentId: string;
}

export function RemoveStudentButton({ classId, studentId }: RemoveStudentButtonProps) {
  const [state, action, isPending] = useActionState(removeStudentAction, {});
  const [isConfirming, setIsConfirming] = useState(false);
  if (!isConfirming) {
    return (
      <>
        <Button variant="outline" onClick={() => setIsConfirming(true)}>
          Xóa khỏi lớp
        </Button>
        <ActionFeedback state={state} />
      </>
    );
  }
  return (
    <form action={action} className="inline-form">
      <input type="hidden" name="classId" value={classId} />
      <input type="hidden" name="studentId" value={studentId} />
      <ul className="text-points small">
        <li>Học viên không mở được bài của lớp nữa, kể cả bài đang làm dở.</li>
        <li>Bài đã nộp không bị xóa, nhưng tên không còn trong bảng học viên và file CSV.</li>
        <li>Còn mã lớp thì học viên vào lại được; muốn chặn thì đổi mã lớp.</li>
      </ul>
      <div className="button-row">
        <Button type="submit" disabled={isPending}>
          Xác nhận xóa
        </Button>
        <Button variant="ghost" onClick={() => setIsConfirming(false)}>
          Giữ trong lớp
        </Button>
      </div>
      <ActionFeedback state={state} />
    </form>
  );
}
