"use server";

import { refresh } from "next/cache";
import { z } from "zod";

import {
  ASSIGNMENT_ACTIONS,
  assignmentChangesSchema,
  describeAssignmentAction,
} from "@/lib/assignment-management";
import { getCurrentAccount } from "@/lib/server/account";
import { manageAssignment, updateAssignment } from "@/lib/server/assignment-management";
import { ServiceError } from "@/lib/server/supabase";

import type { AssignmentAction, AssignmentChanges } from "@/lib/assignment-management";

export interface AssignmentManagementResult {
  error?: string;
  notice?: string;
}

const FAILURE = "Chưa lưu được thay đổi. Bạn thử lại nhé.";

const ERROR_MESSAGES: Record<string, string> = {
  assignment_not_found:
    "Không tìm thấy bài này trong lớp của bạn. Tải lại trang để xem danh sách mới.",
  assignment_state_changed: "Bài vừa được đổi ở nơi khác. Tải lại trang để xem trạng thái mới.",
  due_in_past: "Hạn nộp mới phải ở sau thời điểm hiện tại.",
  due_required: "Bài này công bố kết quả sau hạn nên cần có hạn nộp.",
  invalid_input: "Tên bài cần có từ 1 đến 160 ký tự.",
};

function describeError(error: unknown) {
  return error instanceof ServiceError ? (ERROR_MESSAGES[error.code] ?? FAILURE) : FAILURE;
}

// Who may change the assignment is checked by the database, for teachers and admins alike.
export async function updateAssignmentAction(
  assignmentId: string,
  input: AssignmentChanges,
): Promise<AssignmentManagementResult> {
  const account = await getCurrentAccount();
  const changes = assignmentChangesSchema.safeParse(input);
  if (!account || !z.uuid().safeParse(assignmentId).success) {
    return { error: ERROR_MESSAGES.assignment_not_found };
  }
  if (!changes.success) {
    return { error: "Kiểm tra lại tên bài và hạn nộp." };
  }
  try {
    const status = await updateAssignment(account.id, assignmentId, changes.data);
    if (status === "unchanged") {
      return { notice: "Chưa có gì thay đổi." };
    }
  } catch (error) {
    return { error: describeError(error) };
  }
  refresh();
  return { notice: `Đã lưu “${changes.data.title}”.` };
}

export async function manageAssignmentAction(
  assignmentId: string,
  title: string,
  action: AssignmentAction,
): Promise<AssignmentManagementResult> {
  const account = await getCurrentAccount();
  if (
    !account ||
    !z.uuid().safeParse(assignmentId).success ||
    !z.enum(ASSIGNMENT_ACTIONS).safeParse(action).success
  ) {
    return { error: ERROR_MESSAGES.assignment_not_found };
  }
  try {
    await manageAssignment(account.id, assignmentId, action);
  } catch (error) {
    return { error: describeError(error) };
  }
  refresh();
  return { notice: describeAssignmentAction(action, title) };
}
