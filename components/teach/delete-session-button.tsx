"use client";

import { useActionState, useState } from "react";

import { classSessionAction } from "@/app/actions/classes";
import { ActionFeedback } from "@/components/teach/action-feedback";
import { useConfirmFocus } from "@/components/teach/use-confirm-focus";
import { Button } from "@/components/ui/button";

interface DeleteSessionButtonProps {
  classId: string;
  sessionId: string;
  /** The session's day as shown in its heading, for the button's name. */
  dayLabel: string;
}

// A session note cannot be brought back, so deleting it takes a second, deliberate click.
export function DeleteSessionButton({ classId, sessionId, dayLabel }: DeleteSessionButtonProps) {
  const [state, action, isPending] = useActionState(classSessionAction, {});
  const [isConfirming, setIsConfirming] = useState(false);
  const { triggerRef, confirmRef } = useConfirmFocus(isConfirming);
  if (!isConfirming) {
    return (
      <>
        <Button ref={triggerRef} variant="ghost" onClick={() => setIsConfirming(true)}>
          Xóa<span className="visually-hidden"> buổi dạy {dayLabel}</span>
        </Button>
        <ActionFeedback state={state} />
      </>
    );
  }
  return (
    <form action={action} className="inline-form">
      <input type="hidden" name="classId" value={classId} />
      <input type="hidden" name="sessionId" value={sessionId} />
      <p className="small">
        Xóa buổi dạy này khỏi nhật ký, kể cả ghi chú và điểm danh? Không khôi phục được.
      </p>
      <div className="button-row">
        <Button ref={confirmRef} type="submit" name="operation" value="delete" disabled={isPending}>
          Xác nhận xóa
        </Button>
        <Button variant="ghost" onClick={() => setIsConfirming(false)}>
          Giữ lại
        </Button>
      </div>
      <ActionFeedback state={state} />
    </form>
  );
}
