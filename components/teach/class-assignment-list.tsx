import Link from "next/link";

import { describeAssignmentKind, describeDue } from "@/components/classroom/assignment-labels";
import { AssignmentManager } from "@/components/teach/assignment-manager";
import { CopyMessageButton } from "@/components/teach/copy-message-button";
import { PagedList } from "@/components/ui/paged-list";
import { formatPercent } from "@/lib/grading/grade";

import type { AssignmentResult } from "@/lib/class-report";
import type { ClassReportAssignment } from "@/lib/server/reports";

// A daily set arrives every morning, so the list comes in short pages with a search box.
const ASSIGNMENTS_PER_PAGE = 6;
// A few names are enough to message the learners; the rest are counted.
const MISSING_NAMES = 5;

interface AssignmentResultLineProps {
  result: AssignmentResult;
  openAttemptCount: number;
}

// How many have handed in, then how well. Current members only, latest attempt each.
function AssignmentResultLine({ result, openAttemptCount }: AssignmentResultLineProps) {
  const { submittedCount, assignedCount, averagePercent } = result;
  return (
    <div className="score-meter-row">
      <span className="score-meter" aria-hidden="true">
        <span style={{ width: `${(submittedCount / assignedCount) * 100}%` }} />
      </span>
      <span className="item-meta">
        {submittedCount}/{assignedCount} học viên đã nộp
        {averagePercent !== null && `, điểm trung bình ${formatPercent(averagePercent)}`}
        {openAttemptCount > 0 && `, ${openAttemptCount} đang làm`}
      </span>
    </div>
  );
}

interface MissingLearnersProps {
  classId: string;
  learners: ClassReportAssignment["missing"];
}

function MissingLearners({ classId, learners }: MissingLearnersProps) {
  const shown = learners.slice(0, MISSING_NAMES);
  return (
    <p className="small missing-learners">
      Chưa nộp:{" "}
      {shown.map((learner, index) => (
        <span key={learner.userId}>
          {index > 0 && ", "}
          <Link href={`/teach/classes/${classId}/students/${learner.userId}`}>{learner.name}</Link>
        </span>
      ))}
      {learners.length > shown.length && ` và ${learners.length - shown.length} học viên khác`}
    </p>
  );
}

export interface ClassAssignmentItem {
  assignment: ClassReportAssignment;
  /** The class chat message; null for a self-study class, which has no one to tell. */
  message: string | null;
}

interface AssignmentItemProps extends ClassAssignmentItem {
  classId: string;
  now: Date;
}

function AssignmentItem({ classId, now, assignment, message }: AssignmentItemProps) {
  return (
    <>
      <div>
        <h3>
          {assignment.title}
          {assignment.status === "closed" && (
            <>
              {" "}
              <span className="status-badge status-neutral">Đã đóng</span>
            </>
          )}
        </h3>
        <p className="item-meta">
          {describeAssignmentKind(assignment)} · {describeDue(assignment.dueAt, now)}
        </p>
        {assignment.result && assignment.result.assignedCount > 0 && (
          <AssignmentResultLine
            result={assignment.result}
            openAttemptCount={assignment.openAttemptCount}
          />
        )}
        {assignment.missing.length > 0 && (
          <MissingLearners classId={classId} learners={assignment.missing} />
        )}
        <div className="button-row assignment-links">
          <Link href={`/teach/assignments/${assignment.id}`}>Xem câu hỏi</Link>
          {message && assignment.status === "published" && (
            <CopyMessageButton message={message} isCompact />
          )}
        </div>
      </div>
      <AssignmentManager
        assignment={{
          id: assignment.id,
          title: assignment.title,
          status: assignment.status,
          dueAt: assignment.dueAt,
          allowLate: assignment.allowLate,
          feedbackPolicy: assignment.feedbackPolicy,
          submittedCount: assignment.submittedCount,
          openAttemptCount: assignment.openAttemptCount,
        }}
      />
    </>
  );
}

interface ClassAssignmentListProps {
  classId: string;
  // The moment the page is read, for "hôm nay" and "ngày mai".
  now: Date;
  items: readonly ClassAssignmentItem[];
}

/** The class's assignments, newest first, a page at a time. */
export function ClassAssignmentList({ classId, now, items }: ClassAssignmentListProps) {
  if (!items.length) {
    return (
      <p>
        Chưa có bài tập nào.{" "}
        <Link href={`/teach/classes/${classId}/assign#new-assignment-title`}>
          Giao bài đầu tiên
        </Link>
        .
      </p>
    );
  }
  return (
    <PagedList
      pageSize={ASSIGNMENTS_PER_PAGE}
      unit="bài"
      searchLabel="Tìm bài đã giao, ví dụ 15/12"
      items={items.map((item) => ({
        key: item.assignment.id,
        text: item.assignment.title,
        content: <AssignmentItem classId={classId} now={now} {...item} />,
      }))}
    />
  );
}
