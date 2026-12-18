import { PagedStudentTable } from "@/components/teach/paged-student-table";
import { LEARNER_LABELS } from "@/lib/class-report";
import { formatDecimal, formatPercent } from "@/lib/grading/grade";
import { formatStudyDay } from "@/lib/study-days";

import type { LearnerLabel, MemberReport } from "@/lib/class-report";

const LABEL_TONES: Record<LearnerLabel, string> = {
  abandoned: "status-wrong",
  failing: "status-wrong",
  weak_listening: "status-attention",
  passing: "status-correct",
  no_data: "status-neutral",
};

interface ClassStudentTableProps {
  classId: string;
  reports: readonly MemberReport[];
  formerMemberCount: number;
}

/** One row per current learner: submissions, average score, listens, last study day, label. */
export function ClassStudentTable({ classId, reports, formerMemberCount }: ClassStudentTableProps) {
  return (
    <>
      {reports.length ? (
        <PagedStudentTable
          rows={reports.map((row) => ({
            key: row.member.userId,
            name: row.member.fullName || row.member.email,
            searchText: `${row.member.fullName} ${row.member.email}`,
            href: `/teach/classes/${classId}/students/${row.member.userId}`,
            submitted: `${row.submittedCount}/${row.assignedCount}`,
            average: row.averagePercent === null ? "—" : formatPercent(row.averagePercent),
            listens: row.averageListens === null ? "—" : formatDecimal(row.averageListens),
            lastStudyDay: row.lastStudyDay ? formatStudyDay(row.lastStudyDay) : "—",
            label: LEARNER_LABELS[row.label],
            tone: LABEL_TONES[row.label],
          }))}
        />
      ) : (
        <p>Chưa có học viên. Gửi link mời hoặc mã lớp ở đầu trang để học viên tự vào lớp.</p>
      )}
      {formerMemberCount > 0 && (
        <p className="small muted">{formerMemberCount} học viên đã rời lớp không hiện ở đây.</p>
      )}
    </>
  );
}
