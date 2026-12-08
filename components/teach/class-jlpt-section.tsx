import Link from "next/link";

import { describeBelowMinimum, orderClassExamRows } from "@/lib/jlpt-class";
import { describeJlptOutcome } from "@/lib/jlpt-history";

import type { ClassExamSummary } from "@/lib/jlpt-class";

interface ClassJlptMember {
  userId: string;
  name: string;
}

interface ClassJlptSectionProps {
  classId: string;
  // Newest first.
  exams: readonly ClassExamSummary[];
  members: readonly ClassJlptMember[];
}

function describeLatest(exam: ClassExamSummary, memberCount: number) {
  const submitted = exam.results.length;
  const below = describeBelowMinimum(exam.lines);
  return [
    `${submitted}/${memberCount} bạn đã nộp, ${exam.passing} bạn ước tính đỗ.`,
    below ? `Dưới điểm sàn: ${below}.` : null,
  ]
    .filter(Boolean)
    .join(" ");
}

// The class's mock exams by scored section: the newest exam per learner, weakest first, then the
// class averages of the earlier ones. N3 scores reading apart, so a section under its minimum
// shows where the class needs a lesson even when totals look fine.
export function ClassJlptSection({ classId, exams, members }: ClassJlptSectionProps) {
  const [latest, ...earlier] = exams;
  if (!latest) {
    return null;
  }
  const rows = orderClassExamRows(members, latest.results);
  return (
    <section className="section-block" aria-labelledby="class-jlpt">
      <h2 id="class-jlpt">Thi thử JLPT</h2>
      <p>
        <strong>
          {latest.title} ({latest.level})
        </strong>
        : {describeLatest(latest, members.length)}
      </p>
      <p className="small muted">
        Điểm quy đổi từ tỉ lệ đúng của lượt nộp mới nhất, chỉ là ước tính; câu bỏ trống tính sai.
        {describeFloors(latest.lines)} Bạn yếu nhất xếp trên cùng.
      </p>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Học viên</th>
              {latest.lines.map((line) => (
                <th key={line.rule.key} scope="col" className="numeric">
                  {line.rule.label}
                </th>
              ))}
              <th scope="col" className="numeric">
                Tổng
              </th>
              <th scope="col">Kết quả</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ member, result }) => (
              <tr key={member.userId}>
                <th scope="row">
                  <Link href={`/teach/classes/${classId}/students/${member.userId}`}>
                    {member.name}
                  </Link>
                </th>
                {latest.lines.map((line, index) => {
                  const score = result?.estimate?.lines[index];
                  return (
                    <td key={line.rule.key} className="numeric" data-label={line.rule.label}>
                      {score ? (
                        <span className={score.isMet ? undefined : "score-below"}>
                          {score.score}/{line.rule.max}
                          {!score.isMet && <span className="small"> dưới sàn</span>}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                  );
                })}
                <td className="numeric" data-label="Tổng">
                  {result?.estimate ? `${result.estimate.total}/180` : "—"}
                </td>
                <td data-label="Kết quả">
                  {result ? describeJlptOutcome(result.estimate) : "Chưa nộp"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {earlier.length > 0 && (
        <>
          <h3>Các đề trước</h3>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th scope="col">Đề</th>
                  <th scope="col" className="numeric">
                    Đã nộp
                  </th>
                  <th scope="col" className="numeric">
                    Ước tính đỗ
                  </th>
                  <th scope="col">Điểm TB từng phần</th>
                  <th scope="col" className="numeric">
                    Tổng TB
                  </th>
                </tr>
              </thead>
              <tbody>
                {earlier.map((exam) => (
                  <tr key={exam.assignmentId}>
                    <th scope="row">
                      {exam.title} ({exam.level})
                    </th>
                    <td className="numeric" data-label="Đã nộp">
                      {exam.results.length}
                    </td>
                    <td className="numeric" data-label="Ước tính đỗ">
                      {exam.passing}
                    </td>
                    <td data-label="Điểm TB từng phần">
                      {exam.lines.some((line) => line.average !== null)
                        ? exam.lines
                            .map(
                              (line) =>
                                `${line.rule.shortLabel} ${line.average ?? "—"}/${line.rule.max}`,
                            )
                            .join(" · ")
                        : "—"}
                    </td>
                    <td className="numeric" data-label="Tổng TB">
                      {exam.averageTotal === null ? "—" : `${exam.averageTotal}/180`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="small muted">
            Đề trước chỉ tính học viên đang trong lớp. Điểm từng đề của mỗi bạn xem ở trang học
            viên.
          </p>
        </>
      )}
    </section>
  );
}

function describeFloors(lines: ClassExamSummary["lines"]): string {
  const floors = new Set(lines.map((line) => line.rule.min));
  if (floors.size === 1) {
    return `Mỗi phần cần từ ${lines[0]?.rule.min ?? 19} điểm trở lên (điểm sàn).`;
  }
  const parts = lines.map((line) => `${line.rule.label} từ ${line.rule.min}`).join(", ");
  return `Điểm sàn: ${parts}.`;
}
