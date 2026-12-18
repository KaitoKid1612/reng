import { cache } from "react";
import Link from "next/link";

import { JlptHistory } from "@/components/classroom/jlpt-history";
import { DailyDayChips } from "@/components/daily-history/daily-day-chips";
import { DailyScoreChart } from "@/components/daily-history/daily-score-chart";
import { DailyStatTiles } from "@/components/daily-history/daily-stat-tiles";
import { AcceptNoticeArea } from "@/components/teach/accept-answer-form";
import { RemoveStudentButton } from "@/components/teach/remove-student-button";
import { PageTabPanel, PageTabs } from "@/components/ui/page-tabs";
import { PagedList } from "@/components/ui/paged-list";
import {
  describeRowScore,
  StudentAssignmentAnswers,
} from "@/components/teach/student-assignment-answers";
import { parseAnswerOutcome } from "@/lib/answer-outcome";
import { LEARNER_LABELS } from "@/lib/class-report";
import { formatDecimal, formatPercent } from "@/lib/grading/grade";
import { summarizeJlptHistory } from "@/lib/jlpt-history";
import { getCurrentAccount, requireTeacher } from "@/lib/server/account";
import { loadOrNotFound } from "@/lib/server/pages";
import { getStudentDetail } from "@/lib/server/reports";
import { toStudyDay } from "@/lib/study-days";

import type { DailyDay } from "@/lib/daily-history";
import type { Metadata } from "next";

const ASSIGNMENTS_PER_PAGE = 5;

// Request-scoped, so the tab title and the page share one read.
const loadDetail = cache(
  (teacherId: string, id: string, uid: string, assignmentId?: string, day?: string) =>
    getStudentDetail(teacherId, id, uid, new Date(), assignmentId, day),
);

export async function generateMetadata({
  params,
  searchParams,
}: StudentDetailPageProps): Promise<Metadata> {
  const { id, uid } = await params;
  const account = await getCurrentAccount();
  if (account?.role === "teacher") {
    try {
      const { assignment, day } = await searchParams;
      const detail = await loadDetail(account.id, id, uid, assignment, day);
      return {
        title: `${detail.member.full_name || detail.member.email} · ${detail.classRow.name}`,
      };
    } catch {
      // Not the class owner: the generic title reveals nothing.
    }
  }
  return { title: "Chi tiết học viên" };
}

interface StudentDetailPageProps {
  params: Promise<{ id: string; uid: string }>;
  searchParams: Promise<{ outcome?: string; day?: string; assignment?: string; page?: string }>;
}

export default async function StudentDetailPage({ params, searchParams }: StudentDetailPageProps) {
  const { id, uid } = await params;
  const query = await searchParams;
  const outcome = parseAnswerOutcome(query.outcome);
  const requestedPage = query.page && /^[1-9]\d*$/.test(query.page) ? Number(query.page) : 1;
  const path = `/teach/classes/${id}/students/${uid}`;
  const account = await requireTeacher(path);
  const now = new Date();
  const detail = await loadOrNotFound(loadDetail(account.id, id, uid, query.assignment, query.day));
  const { selectedDay, selectedId } = detail;
  const selectedRow = detail.rows.find((row) => row.assignment.id === selectedId);
  const assignmentHref = (assignmentId: string) => `${path}?assignment=${assignmentId}`;
  const hrefForDay = (day: DailyDay) => `${path}?day=${day.date}#selected-student-assignment`;
  const selectedPath = selectedId ? assignmentHref(selectedId) : path;
  const filterPath =
    selectedDay && selectedDay.assignmentId === selectedId
      ? `${path}?day=${selectedDay.date}`
      : selectedPath;
  // The teacher sees each handed-in mock exam at once, like the answers below.
  const jlptHistory = summarizeJlptHistory(
    detail.rows.flatMap(({ assignment, latest, items }) =>
      assignment.exam && latest?.submittedAt && items.length
        ? [
            {
              assignmentId: assignment.id,
              title: assignment.title,
              level: assignment.exam.level,
              submittedAt: latest.submittedAt,
              items,
            },
          ]
        : [],
    ),
  );
  // A mock exam's row reads as its /180 estimate, as in the table above, not as a percentage.
  const examTotals = new Map(
    jlptHistory.map((entry) => [entry.assignmentId, entry.estimate?.total ?? null]),
  );
  const assignmentLinks = detail.rows.map((row) => {
    const counts = row.counts;
    return {
      key: row.assignment.id,
      text: row.assignment.title,
      content: (
        <>
          <Link
            href={`${assignmentHref(row.assignment.id)}#selected-student-assignment`}
            aria-current={row.assignment.id === selectedId ? "true" : undefined}
            prefetch={false}
          >
            {row.assignment.title}
          </Link>
          <span className="item-meta">
            {row.latest ? `${counts.wrong} sai / ${counts.all} câu` : "chưa nộp"}
            {describeRowScore(row.percent, examTotals.get(row.assignment.id))}
          </span>
        </>
      ),
    };
  });
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>{detail.member.full_name || detail.member.email}</h1>
          <p>
            <Link href={`/teach/classes/${detail.classRow.id}`}>{detail.classRow.name}</Link>,{" "}
            {detail.member.email}
            {detail.hasLeft ? ", đã rời lớp" : ""}
          </p>
        </div>
        <span className="status-badge status-neutral">{LEARNER_LABELS[detail.report.label]}</span>
      </div>
      <p className="student-report">
        Đã nộp {detail.report.submittedCount}/{detail.report.assignedCount} bài, điểm trung bình{" "}
        {detail.report.averagePercent === null ? "—" : formatPercent(detail.report.averagePercent)}
        {detail.report.averageListens !== null &&
          `, nghe trung bình ${formatDecimal(detail.report.averageListens)} lần mỗi câu nghe`}
        .
      </p>
      <PageTabs
        label="Các phần của học viên"
        tabs={[
          { id: "bai-da-giao", label: "Bài đã giao và câu trả lời", count: detail.rows.length },
          ...(detail.dailyDays.length ? [{ id: "hang-ngay", label: "Luyện tập hằng ngày" }] : []),
          ...(jlptHistory.length ? [{ id: "thi-thu", label: "Thi thử JLPT" }] : []),
          ...(detail.classRow.self_study ? [] : [{ id: "thanh-vien", label: "Thành viên lớp" }]),
        ]}
      >
        <PageTabPanel id="bai-da-giao">
          <section className="section-block" aria-labelledby="student-answers">
            <h2 id="student-answers" className="visually-hidden">
              Bài đã giao và câu trả lời
            </h2>
            <AcceptNoticeArea>
              {detail.rows.length === 0 && <p className="muted">Chưa có bài được giao.</p>}
              {assignmentLinks.length > 0 && (
                <PagedList
                  // Another assignment opened from the chart brings its own page of the list.
                  key={selectedId}
                  pageSize={ASSIGNMENTS_PER_PAGE}
                  unit="bài"
                  searchLabel="Tìm bài đã giao, ví dụ 15/12"
                  startKey={selectedId ?? undefined}
                  items={assignmentLinks}
                />
              )}
              {selectedRow && (
                <StudentAssignmentAnswers
                  key={selectedRow.assignment.id}
                  row={selectedRow}
                  classId={detail.classRow.id}
                  studentId={uid}
                  examTotal={examTotals.get(selectedRow.assignment.id)}
                  outcome={outcome}
                  filterPath={filterPath}
                  requestedPage={requestedPage}
                  isOpen={Boolean(query.assignment ?? query.day ?? query.outcome ?? query.page)}
                />
              )}
            </AcceptNoticeArea>
          </section>
        </PageTabPanel>
        <PageTabPanel id="hang-ngay">
          {detail.dailyDays.length > 0 && (
            <section className="section-block" aria-labelledby="student-daily">
              <h2 id="student-daily" className="visually-hidden">
                Luyện tập hằng ngày
              </h2>
              <DailyStatTiles days={detail.dailyDays} today={toStudyDay(now)} />
              <section className="chart-panel" aria-labelledby="student-daily-chart">
                <h3 id="student-daily-chart">Điểm theo ngày</h3>
                <DailyScoreChart
                  days={detail.dailyDays}
                  selectedDate={selectedDay?.date}
                  hrefForDay={hrefForDay}
                />
              </section>
              <DailyDayChips
                days={detail.dailyDays}
                selectedDate={selectedDay?.date}
                hrefForDay={hrefForDay}
                monthHeadingLevel={3}
              />
            </section>
          )}
        </PageTabPanel>
        <PageTabPanel id="thi-thu">
          {jlptHistory.length > 0 && (
            <JlptHistory
              entries={jlptHistory}
              hrefFor={(entry) =>
                `${assignmentHref(entry.assignmentId)}#selected-student-assignment`
              }
            />
          )}
        </PageTabPanel>
        <PageTabPanel id="thanh-vien">
          {!detail.classRow.self_study && (
            <section className="section-block" aria-labelledby="student-membership">
              <h2 id="student-membership">Thành viên lớp</h2>
              {detail.hasLeft ? (
                <p className="muted">
                  Học viên đã rời lớp. Điểm và bài đã nộp vẫn giữ ở đây; nếu còn mã lớp, học viên
                  vào lại được. Muốn chặn thì đổi mã lớp ở trang lớp.
                </p>
              ) : (
                <RemoveStudentButton classId={detail.classRow.id} studentId={uid} />
              )}
            </section>
          )}
        </PageTabPanel>
      </PageTabs>
    </>
  );
}
