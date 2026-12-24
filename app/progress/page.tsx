import { BookOpenCheck, CalendarCheck, Layers, Target } from "lucide-react";
import Link from "next/link";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { AssignmentStatusBadge } from "@/components/classroom/assignment-labels";
import { JlptHistory } from "@/components/classroom/jlpt-history";
import { CardProgress } from "@/components/progress/card-progress";
import { KindList } from "@/components/progress/kind-list";
import { MedalShelf } from "@/components/progress/medal-shelf";
import { MilestoneTrack } from "@/components/progress/milestone-track";
import { StreakCard } from "@/components/progress/streak-card";
import { StudyCalendarGrid } from "@/components/progress/study-calendar";
import { WeeklyBoardCard } from "@/components/progress/weekly-board";
import { WeeklyScoreChart } from "@/components/progress/weekly-score-chart";
import { buttonVariants } from "@/components/ui/button";
import { IconChip } from "@/components/ui/icon-chip";
import { PageTabPanel, PageTabs } from "@/components/ui/page-tabs";
import { PagedList } from "@/components/ui/paged-list";
import { listAchievements } from "@/lib/achievements";
import { formatPercent } from "@/lib/grading/grade";
import { requireStudent } from "@/lib/server/account";
import { loadWeeklyBoardsSafely } from "@/lib/server/weekly-board";
import { listLearnerJlptHistory } from "@/lib/server/jlpt-history";
import { describeJlptOutcome } from "@/lib/jlpt-history";
import { getProgressSummary, getQuestionKindStats } from "@/lib/server/learner";
import { buildStudyCalendar } from "@/lib/study-calendar";
import { formatStudyDateTime } from "@/lib/study-days";
import { describeStudyCard } from "@/lib/study-streak";
import { weeklyScores } from "@/lib/weekly-scores";

import type { Tint } from "@/components/ui/icon-chip";
import type { JlptHistoryEntry } from "@/lib/jlpt-history";
import type { LucideIcon } from "lucide-react";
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

interface StatTileProps {
  icon: LucideIcon;
  tint: Tint;
  value: number | string;
  label: string;
}

function StatTile({ icon, tint, value, label }: StatTileProps) {
  return (
    <div className="stat-tile" data-with-icon>
      <IconChip icon={icon} tint={tint} />
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
      </div>
    </div>
  );
}

// In place of the calendar until the first day of study.
function FirstSteps() {
  return (
    <section className="feature-panel first-steps" aria-labelledby="first-steps-title">
      <h3 id="first-steps-title">Dấu đầu tiên đang chờ bạn</h3>
      <p>Nộp một bài hoặc ôn một thẻ là hôm nay có dấu. Chưa có lớp thì tự học trước cũng được.</p>
      <div className="button-row">
        <Link href="/classes" className={buttonVariants()}>
          Mở Lớp của tôi
        </Link>
        <Link href="/self-study" className={buttonVariants({ variant: "outline" })}>
          Tự học
        </Link>
      </div>
    </section>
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
  const weeks = weeklyScores(
    summary.assignments.map((item) => ({
      percent: item.latestPercent,
      submittedAt: item.submittedAt,
    })),
    now,
    PROGRESS_WEEKS,
  );
  const calendar = buildStudyCalendar(summary.activity, now, CALENDAR_WEEKS);
  const submitted = summary.assignments.filter((item) => item.submittedAt !== null);
  const studiesJapanese = summary.classes.some((item) => item.subject === "japanese");
  const achievements = listAchievements({
    sets: submitted.length,
    perfect: submitted.filter((item) => item.latestPercent === 100).length,
    mistakes: summary.mistakes.resolved,
    cards: summary.vocab.total,
    lessons: summary.reading.length,
    exams: studiesJapanese || jlptHistory.length ? jlptHistory.length : undefined,
  });
  // A grid of grey days and a row of zeros say nothing to someone who has just signed up.
  const hasStarted =
    summary.activity.length + submitted.length + summary.reading.length + summary.vocab.total > 0;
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
                <MilestoneTrack days={summary.streak} />
              </div>
              {hasStarted ? <StudyCalendarGrid calendar={calendar} /> : <FirstSteps />}
            </div>
          </section>
          {hasStarted && (
            <div className="stat-tiles">
              <StatTile
                icon={CalendarCheck}
                tint="leaf"
                value={calendar.activeDays}
                label={`ngày có học trong ${CALENDAR_WEEKS} tuần`}
              />
              <StatTile
                icon={BookOpenCheck}
                tint="indigo"
                value={summary.reading.length}
                label="bài đã đọc xong"
              />
              <StatTile
                icon={Target}
                tint="bell"
                value={
                  summary.averagePercent === null ? "—" : formatPercent(summary.averagePercent)
                }
                label="điểm bài tập trung bình"
              />
              {/* Due vocabulary plus every mistake not yet learned, due today or later. */}
              <StatTile
                icon={Layers}
                tint="plum"
                value={summary.vocab.due + summary.mistakes.open}
                label="thẻ chưa thuộc"
              />
            </div>
          )}
          <MedalShelf achievements={achievements} />
          <div className="progress-columns">
            {boards.length > 0 && (
              <div>
                {boards.map((board) => (
                  <WeeklyBoardCard key={board.teacherId} board={board} />
                ))}
              </div>
            )}
            <CardProgress vocab={summary.vocab} mistakes={summary.mistakes} />
          </div>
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
            <KindList stats={kindStats} />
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
