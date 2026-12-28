"use client";

import { useActionState } from "react";

import { setTeacherApprovalAction } from "@/app/actions/admin";
import { ActionFeedback } from "@/components/teach/action-feedback";
import { Button } from "@/components/ui/button";

interface ApprovalSettingFormProps {
  isRequired: boolean;
}

export function ApprovalSettingForm({ isRequired }: ApprovalSettingFormProps) {
  const [state, action, isPending] = useActionState(setTeacherApprovalAction, {});
  return (
    <form action={action} className="form-card">
      <label className="choice-label">
        <input type="checkbox" name="approvalRequired" defaultChecked={isRequired} />
        Duyệt giáo viên mới trước khi cho dạy
      </label>
      <ul className="text-points small muted">
        <li>Bật: giáo viên gửi yêu cầu, bạn duyệt thì mới dạy được.</li>
        <li>Tắt: giáo viên tự kích hoạt.</li>
      </ul>
      <ActionFeedback state={state} />
      <Button type="submit" disabled={isPending}>
        Lưu cài đặt
      </Button>
    </form>
  );
}
