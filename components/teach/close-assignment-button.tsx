"use client";

import { useActionState, useState } from "react";

import { closeAssignmentAction } from "@/app/actions/classes";
import { ActionFeedback } from "@/components/teach/action-feedback";
import { useConfirmFocus } from "@/components/teach/use-confirm-focus";
import { Button } from "@/components/ui/button";

interface CloseAssignmentButtonProps {
  assignmentId: string;
  title: string;
  openAttemptCount: number;
}

export function CloseAssignmentButton({
  assignmentId,
  title,
  openAttemptCount,
}: CloseAssignmentButtonProps) {
  const [state, action, isPending] = useActionState(closeAssignmentAction, {});
  const [isConfirming, setIsConfirming] = useState(false);
  const { triggerRef, confirmRef } = useConfirmFocus(isConfirming);
  if (!isConfirming) {
    return (
      <>
        <Button ref={triggerRef} variant="ghost" onClick={() => setIsConfirming(true)}>
          Đóng bài<span className="visually-hidden"> {title}</span>
        </Button>
        <ActionFeedback state={state} />
      </>
    );
  }
  return (
    <form action={action} className="inline-form">
      <input type="hidden" name="assignmentId" value={assignmentId} />
      <p className="small">
        {openAttemptCount > 0
          ? `${openAttemptCount} học viên đang làm dở sẽ không nộp được nữa.`
          : "Học viên sẽ không bắt đầu làm hay nộp thêm được nữa."}{" "}
        Không mở lại được.
      </p>
      <div className="button-row">
        <Button ref={confirmRef} type="submit" disabled={isPending}>
          Xác nhận đóng
        </Button>
        <Button variant="ghost" onClick={() => setIsConfirming(false)}>
          Giữ bài mở
        </Button>
      </div>
      <ActionFeedback state={state} />
    </form>
  );
}
