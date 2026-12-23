import Link from "next/link";

import { describeDue, MODE_LABELS } from "@/components/classroom/assignment-labels";
import { AssignmentManager } from "@/components/teach/assignment-manager";
import { RestoreAssignmentButton } from "@/components/teach/restore-assignment-button";
import { formatStudyDateTime } from "@/lib/study-days";

import type { AdminAssignment } from "@/lib/server/admin-directory";

interface AdminAssignmentListProps {
  now: Date;
  assignments: readonly AdminAssignment[];
  /** Off on a class's own page, where every row is from the same class. */
  showClass: boolean;
}

export function AdminAssignmentList({ now, assignments, showClass }: AdminAssignmentListProps) {
  return (
    <ul className="item-list directory-list">
      {assignments.map((item) => (
        <li key={item.id}>
          <div>
            <h3>
              {item.title}
              {item.status === "closed" && (
                <>
                  {" "}
                  <span className="status-badge status-neutral">Đã đóng</span>
                </>
              )}
            </h3>
            {showClass && (
              <p className="item-meta">
                <Link href={`/admin/classes/${item.class_id}`}>{item.class_name}</Link> · Giáo viên{" "}
                {item.teacher_name || "chưa đặt tên"}
              </p>
            )}
            <p className="item-meta">
              {MODE_LABELS[item.mode]} · {describeDue(item.due_at, now)} · {item.submitted_count}{" "}
              học viên đã nộp
              {item.open_count > 0 && ` · ${item.open_count} đang làm`}
            </p>
            {item.deleted_at && (
              <p className="item-meta">Xóa lúc {formatStudyDateTime(item.deleted_at)}</p>
            )}
          </div>
          {item.status === "deleted" ? (
            <RestoreAssignmentButton assignmentId={item.id} title={item.title} />
          ) : (
            <AssignmentManager
              assignment={{
                id: item.id,
                title: item.title,
                status: item.status,
                dueAt: item.due_at,
                allowLate: item.allow_late,
                feedbackPolicy: item.feedback_policy,
                submittedCount: item.submitted_count,
                openAttemptCount: item.open_count,
              }}
            />
          )}
        </li>
      ))}
    </ul>
  );
}
