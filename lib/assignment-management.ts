import { z } from "zod";

/** What can be done with an assignment already given, besides changing its name and deadline. */
export const ASSIGNMENT_ACTIONS = ["close", "reopen", "delete", "restore"] as const;

export type AssignmentAction = (typeof ASSIGNMENT_ACTIONS)[number];

// Questions, pass mark and attempts stay fixed: learners have answered against them.
export const assignmentChangesSchema = z.object({
  title: z.string().trim().min(1).max(160),
  dueAt: z.iso.datetime({ offset: true }).nullable(),
  allowLate: z.boolean(),
});

export type AssignmentChanges = z.infer<typeof assignmentChangesSchema>;

const ACTION_NOTICES: Record<AssignmentAction, (title: string) => string> = {
  close: (title) => `Đã đóng “${title}”. Học viên không nộp thêm được.`,
  reopen: (title) => `Đã mở lại “${title}”.`,
  delete: (title) => `Đã chuyển “${title}” vào thùng rác.`,
  restore: (title) => `Đã khôi phục “${title}” cùng bài nộp và điểm.`,
};

export function describeAssignmentAction(action: AssignmentAction, title: string) {
  return ACTION_NOTICES[action](title);
}

/** Why reopening alone does not let learners hand in again; null when it does. */
export function reopenWarning(dueAt: string | null, allowLate: boolean, now: Date) {
  return dueAt !== null && !allowLate && Date.parse(dueAt) <= now.getTime()
    ? "Bài đã quá hạn. Đổi hạn nộp sang ngày sau thì học viên mới làm được."
    : null;
}
