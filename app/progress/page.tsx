import Link from "next/link";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { AssignmentStatusBadge } from "@/components/classroom/assignment-labels";
import { JlptHistory } from "@/components/classroom/jlpt-history";
import { StreakCard } from "@/components/progress/streak-card";
import { StudyCalendarGrid } from "@/components/progress/study-calendar";
import { WeeklyScoreChart } from "@/components/progress/weekly-score-chart";
import { buttonVariants } from "@/components/ui/button";
import { PageTabPanel, PageTabs } from "@/components/ui/page-tabs";
import { PagedList } from "@/components/ui/paged-list";
import { scoreBand } from "@/lib/daily-history";
import { formatPercent } from "@/lib/grading/grade";
import { WeeklyBoardCard } from "@/components/progress/weekly-board";
import { requireStudent } from "@/lib/server/account";
import { loadWeeklyBoardsSafely } from "@/lib/server/weekly-board";
import { listLearnerJlptHistory } from "@/lib/server/jlpt-history";
import { describeJlptOutcome } from "@/lib/jlpt-history";
import { getProgressSummary, getQuestionKindStats } from "@/lib/server/learner";
import { weakestKind } from "@/lib/question-kinds";
import { buildStudyCalendar } from "@/lib/study-calendar";
import { formatStudyDateTime } from "@/lib/study-days";
import { describeStudyCard, STREAK_MILESTONES } from "@/lib/study-streak";
import { weeklyScores } from "@/lib/weekly-scores";

import type { JlptHistoryEntry } from "@/lib/jlpt-history";
import type { CSSProperties } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tiến độ của tôi" };

// Eight weeks show about two months of class work without crowding a phone screen.
const PROGRESS_WEEKS = 8;
// About three months of study days still fit a 360px screen as a calendar.
const CALENDAR_WEEKS = 12;
const DAY_MS = 24 * 60 * 60 * 1000;
// Daily sets add one assignment a day; older ones fold away like on the class pages.
const ASSIGNMENTS_PER_PAGE = 8;

type ProgressAssignment = Awaited<ReturnType<typeof getProgressSummary>>["assignments"][number];

interface ProgressAssignmentItemProps {
  item: ProgressAssignment;
  // A mock exam reads as its JLPT result, as on its result page, not as a percentage.
  exam?: JlptHistoryEntry;
}

function describeScore(item: ProgressAssignment, exam: JlptHistoryEntry | undefined) {
  if (exam) {
    return exam.estimate
      ? `${exam.estimate.total}/180 (ước tính) · ${describeJlptOutcome(exam.estimate)}`
      : describeJlptOutcome(null, exam.sections);
  }
  if (item.latestPercent === null) {
    // Work not handed in says so in its label already.
    return item.status === "submitted" ? "Chưa có điểm hiển thị" : "";
  }
  return `Lượt mới nhất ${formatPercent(item.latestPercent)}`;
}

function ProgressAssignmentItem({ item, exam }: ProgressAssignmentItemProps) {
  const isSubmitted = item.status === "submitted";
  const meta = [describeScore(item, exam), item.classEnded ? "Lớp đã kết thúc" : ""]
    .filter(Boolean)
    .join(" · ");
  return (
    <>
      <div>
        {/* A finished class takes no more work, so only handed-in work still opens. */}
        <h3>
          {item.classEnded && !isSubmitted ? (
            item.assignment.title
          ) : (
            <Link href={`/assignments/${item.assignment.id}${isSubmitted ? "/results" : ""}`}>
              {item.assignment.title}
            </Link>
          )}
        </h3>
        {meta && <p className="item-meta">{meta}</p>}
      </div>
      <AssignmentStatusBadge status={item.status} />
    </>
  );
}

export default async function ProgressPage() {
  const account = await requireStudent("/progress");
  const now = new Date();
  const calendarSince = new Date(now.getTime() - CALENDAR_WEEKS * 7 * DAY_MS);
  const [summary, kindStats, jlptHistory, boards] = await Promise.all([
    getProgressSummary(account.id, now, calendarSince),
    getQuestionKindStats(account.id, now),
    listLearnerJlptHistory(account.id, now),
    loadWeeklyBoardsSafely(account.id, now),
  ]);
  const examResults = new Map(jlptHistory.map((entry) => [entry.assignmentId, entry]));
  const weakest = weakestKind(kindStats);
  const weeks = weeklyScores(
    summary.assignments.map((item) => ({
      percent: item.latestPercent,
      submittedAt: item.submittedAt,
    })),
    now,
    PROGRESS_WEEKS,
  );
  const calendar = buildStudyCalendar(summary.activity, now, CALENDAR_WEEKS);
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Tiến độ của tôi</h1>
        </div>
      </div>
      <PageTabs
        label="Các phần của tiến độ"
        tabs={[
          { id: "tong-quan", label: "Tổng quan" },
          { id: "bai-tap", label: "Bài tập", count: summary.assignments.length },
          ...(jlptHistory.length ? [{ id: "thi-thu", label: "Thi thử JLPT" }] : []),
          { id: "dang-cau", label: "Theo dạng câu" },
          { id: "doc-bai", label: "Đọc bài", count: summary.reading.length },
        ]}
      >
        <PageTabPanel id="tong-quan">
          <section className="section-block" aria-labelledby="streak-progress">
            <h2 id="streak-progress">Chuỗi ngày học</h2>
            <div className="streak-section">
              <div>
                <StreakCard card={describeStudyCard(summary.activity, now)} headingLevel="h3" />
                <ul className="milestone-list" aria-label="Mốc của chuỗi hiện tại">
                  {STREAK_MILESTONES.map((milestone) => (
                    <li key={milestone} data-reached={summary.streak >= milestone}>
                      {milestone} ngày
                      <span className="visually-hidden">
                        {summary.streak >= milestone ? ", đã đạt" : ", chưa đạt"}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <StudyCalendarGrid calendar={calendar} />
            </div>
          </section>
          <div className="stat-tiles">
            <div className="stat-tile">
              <strong>{calendar.activeDays}</strong>
              <span>ngày có học trong {CALENDAR_WEEKS} tuần</span>
            </div>
            <div className="stat-tile">
              <strong>{summary.reading.length}</strong>
              <span>bài đã đọc xong</span>
            </div>
            <div className="stat-tile">
              <strong>
                {summary.averagePercent === null ? "—" : formatPercent(summary.averagePercent)}
              </strong>
              <span>điểm bài tập trung bình</span>
            </div>
            <div className="stat-tile">
              <strong>{summary.vocab.due + summary.mistakes.open}</strong>
              {/* Due vocabulary plus every mistake not yet learned, due today or later. */}
              <span>thẻ chưa thuộc</span>
            </div>
          </div>
          {boards.map((board) => (
            <WeeklyBoardCard key={board.teacherId} board={board} />
          ))}
          <section className="section-block" aria-labelledby="card-progress">
            <h2 id="card-progress">Thẻ ôn tập</h2>
            <p>
              {summary.vocab.total} thẻ từ vựng và kanji ({summary.vocab.due} đến hạn),{" "}
              {summary.mistakes.open} câu trong sổ lỗi chưa thuộc, {summary.mistakes.resolved} câu
              đã thuộc.
            </p>
            <Link href="/review" className={buttonVariants({ variant: "outline" })}>
              Ôn tập ngay
            </Link>
          </section>
        </PageTabPanel>
        <PageTabPanel id="bai-tap">
          <section className="section-block" aria-labelledby="assignment-progress">
            <h2 id="assignment-progress" className="visually-hidden">
              Bài tập
            </h2>
            {summary.assignments.length > 0 && (
              <section className="chart-panel" aria-labelledby="weekly-scores">
                <h3 id="weekly-scores">Điểm bài tập theo tuần</h3>
                <WeeklyScoreChart weeks={weeks} />
              </section>
            )}
            {summary.assignments.length ? (
              <PagedList
                pageSize={ASSIGNMENTS_PER_PAGE}
                unit="bài"
                searchLabel="Tìm bài tập, ví dụ 15/12"
                items={summary.assignments.map((item) => ({
                  key: item.assignment.id,
                  text: item.assignment.title,
                  content: (
                    <ProgressAssignmentItem
                      item={item}
                      exam={examResults.get(item.assignment.id)}
                    />
                  ),
                }))}
              />
            ) : (
              <p className="muted">Chưa có bài tập nào được giao.</p>
            )}
          </section>
        </PageTabPanel>
        <PageTabPanel id="thi-thu">
          {jlptHistory.length > 0 && (
            <JlptHistory
              entries={jlptHistory}
              hrefFor={(entry) => `/assignments/${entry.assignmentId}/results`}
            />
          )}
        </PageTabPanel>
        <PageTabPanel id="dang-cau">
          <section className="section-block" aria-labelledby="kind-progress">
            <h2 id="kind-progress" className="visually-hidden">
              Theo dạng câu
            </h2>
            {kindStats.length ? (
              <>
                {weakest && (
                  <p className="inline-links">
                    Dạng bạn hay sai nhất: <strong>{weakest.label}</strong> ({weakest.percent}%
                    đúng). Ôn lại các câu sai trong <Link href="/mistakes">Sổ lỗi</Link>.
                  </p>
                )}
                <table className="data-table">
                  <thead>
                    <tr>
                      <th scope="col">Dạng câu</th>
                      <th scope="col" className="numeric">
                        Đã làm
                      </th>
                      <th scope="col" className="numeric">
                        Đúng
                      </th>
                      <th scope="col" className="numeric">
                        Tỉ lệ đúng
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {kindStats.map((stat) => (
                      <tr key={stat.kind}>
                        <td>{stat.label}</td>
                        <td className="numeric" data-label="Đã làm">
                          {stat.answered}
                        </td>
                        <td className="numeric" data-label="Đúng">
                          {stat.correct}
                        </td>
                        <td className="numeric" data-label="Tỉ lệ đúng">
                          <span
                            className="kind-bar"
                            data-band={scoreBand(stat.percent)}
                            style={{ "--percent": stat.percent } as CSSProperties}
                            aria-hidden="true"
                          >
                            <span />
                          </span>
                          {stat.percent}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            ) : (
              <p className="muted">Chưa có câu trả lời nào để thống kê.</p>
            )}
          </section>
        </PageTabPanel>
        <PageTabPanel id="doc-bai">
          <section className="section-block" aria-labelledby="reading-progress">
            <h2 id="reading-progress" className="visually-hidden">
              Đọc bài
            </h2>
            {summary.reading.length ? (
              <PagedList
                pageSize={ASSIGNMENTS_PER_PAGE}
                unit="bài"
                searchLabel="Tìm bài đã đọc"
                items={summary.reading.map((item) => ({
                  key: item.lessonId,
                  text: item.title,
                  content: (
                    <>
                      <h3>{item.title}</h3>
                      <span className="item-meta">
                        Xong lúc {formatStudyDateTime(item.completedAt)}
                      </span>
                    </>
                  ),
                }))}
              />
            ) : (
              <p className="muted">
                Mở một bài học trong lớp và bấm “Đánh dấu đã đọc xong” khi bạn đọc hết bài.
              </p>
            )}
          </section>
        </PageTabPanel>
      </PageTabs>
      <nav className="page-more-links" aria-label="Liên kết khác">
        <Link href="/settings/notifications" className={buttonVariants({ variant: "ghost" })}>
          Cài đặt nhắc học
        </Link>
        <SignOutButton />
      </nav>
    </>
  );
}
