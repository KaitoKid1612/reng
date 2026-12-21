import { Suspense } from "react";
import Link from "next/link";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { ClassWorkMeter } from "@/components/classroom/class-work-meter";
import { JoinClassForm } from "@/components/classroom/join-class-form";
import { TodayPlan } from "@/components/classroom/today-plan";
import { UpcomingSession } from "@/components/classroom/upcoming-session";
import { WeeklyBoardTeaser } from "@/components/progress/weekly-board";
import {
  describeAssignmentKind,
  describeOpenDue,
  describeWorkAction,
  inSentence,
  WorkStatusBadge,
} from "@/components/classroom/assignment-labels";
import { buttonVariants } from "@/components/ui/button";
import { LinkPending } from "@/components/ui/link-pending";
import { PagedList } from "@/components/ui/paged-list";
import { practiceRetriesLeft } from "@/lib/assignment";
import { requireStudent } from "@/lib/server/account";
import { loadWeeklyBoardsSafely } from "@/lib/server/weekly-board";
import { getLearnerAgenda } from "@/lib/server/learner";
import { foldMissedDailySets } from "@/lib/learner-today";
import { planLearnerToday } from "@/lib/server/learner-today";

import type { Metadata } from "next";
import type { PagedListItem } from "@/components/ui/paged-list";

export const metadata: Metadata = { title: "Lớp của tôi" };

// The full work list stays short on a phone; less urgent work folds below it.
const WORK_PER_PAGE = 4;
const CLASSES_PER_PAGE = 5;

interface BoardTeasersProps {
  userId: string;
  now: Date;
}

async function BoardTeasers({ userId, now }: BoardTeasersProps) {
  const boards = await loadWeeklyBoardsSafely(userId, now);
  return boards.map((board) => <WeeklyBoardTeaser key={board.teacherId} board={board} />);
}

export default async function ClassesPage() {
  const account = await requireStudent("/classes");
  const now = new Date();
  const agenda = await getLearnerAgenda(account.id, now);
  const today = planLearnerToday(agenda, now);
  // With work from several classes, each item says which class it belongs to.
  const classNames = new Map(agenda.classes.map((item) => [item.id, item.name]));
  const hasSeveralClasses = agenda.classes.length > 1;
  const { listed: openWork, missed: missedDaily } = foldMissedDailySets(
    agenda.openAssignments,
    agenda.dailyAssignmentIds,
    now,
  );
  const hasOpenWork = agenda.openAssignments.length > 0;
  // The list below "Hôm nay học gì" holds the rest, so no assignment shows twice on the page.
  const todayIds = new Set(
    today.items.flatMap((item) => (item.kind === "assignment" ? [item.assignmentId] : [])),
  );
  const otherWork = openWork.filter((item) => !todayIds.has(item.assignment.id));
  // "Hôm nay học gì" holds the page's main button whenever it lists something to do.
  const todayHasAction = today.items.some((item) => item.kind !== "session" || item.isLive);
  const hasClass = agenda.classes.length > 0;
  // Open work includes a practice handed in below the pass mark while attempts are left.
  const retriesOf = (item: (typeof openWork)[number]) =>
    agenda.dailyAssignmentIds.has(item.assignment.id) ? 0 : practiceRetriesLeft(item, now);
  // Most urgent first: open work, then each class's missed daily sets as one row.
  const workRows: PagedListItem[] = [
    ...otherWork.map((item, index) => ({
      key: item.assignment.id,
      text: `${item.assignment.title} ${classNames.get(item.assignment.classId) ?? ""}`,
      content: (
        <>
          <div>
            <h3>
              <Link href={`/assignments/${item.assignment.id}`}>{item.assignment.title}</Link>
            </h3>
            <p className="item-meta">
              {hasSeveralClasses && `${classNames.get(item.assignment.classId) ?? ""} · `}
              {describeAssignmentKind(item.assignment)},{" "}
              {inSentence(describeOpenDue(item.assignment.dueAt, now))}
            </p>
          </div>
          <div className="button-row item-actions">
            <WorkStatusBadge status={item.status} retriesLeft={retriesOf(item)} />
            <Link
              href={`/assignments/${item.assignment.id}`}
              className={buttonVariants({
                variant: index === 0 && !todayHasAction ? "default" : "outline",
              })}
            >
              {describeWorkAction(item.status, retriesOf(item))}
              <LinkPending />
            </Link>
          </div>
        </>
      ),
    })),
    ...[...missedDaily].map(([classId, count]) => ({
      key: `missed-${classId}`,
      text: `Luyện tập hằng ngày đã lỡ ${classNames.get(classId) ?? ""}`,
      content: (
        <>
          <div>
            <h3>
              <Link href={`/classes/${classId}/daily-practice`}>Luyện tập hằng ngày đã lỡ</Link>
            </h3>
            <p className="item-meta">
              {hasSeveralClasses && `${classNames.get(classId) ?? ""} · `}
              {count} ngày chưa làm, vẫn nộp muộn được
            </p>
          </div>
          <div className="button-row item-actions">
            <Link
              href={`/classes/${classId}/daily-practice`}
              className={buttonVariants({ variant: "outline" })}
            >
              Xem các ngày
            </Link>
          </div>
        </>
      ),
    })),
  ];
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Lớp của tôi</h1>
          <p>Xin chào {account.fullName || account.email}.</p>
        </div>
        {hasClass && (
          <Link href="/join-class" className={buttonVariants({ variant: "outline" })}>
            Vào lớp mới
          </Link>
        )}
      </div>
      {hasClass ? (
        <TodayPlan plan={today} now={now} showClass={hasSeveralClasses} />
      ) : (
        // Joining is the only useful step before the first class, so it leads the page.
        <section className="section-block" aria-labelledby="first-class-title">
          <h2 id="first-class-title">Vào lớp đầu tiên</h2>
          {account.role === "teacher" && (
            <p className="notice-panel">
              Trang này chỉ hiện lớp bạn tham gia học. Lớp bạn dạy nằm ở{" "}
              <Link href="/teach">trang Giảng dạy</Link>.
            </p>
          )}
          <p>
            Nhập mã lớp giáo viên gửi cho bạn. Bài học, bài tập và lịch học của lớp sẽ hiện ở trang
            này.
          </p>
          <JoinClassForm initialCode="" />
          <p className="small">
            Chưa có mã lớp? <Link href="/self-study">Tự học miễn phí</Link> với bảng chữ cái và bài
            học công khai.
          </p>
        </section>
      )}
      {/* The board reads every class of the teacher, so the day's work does not wait for it. */}
      <Suspense fallback={<p className="weekly-board-teaser" aria-hidden="true" />}>
        <BoardTeasers userId={account.id} now={now} />
      </Suspense>
      {/* Classes come before the full work list, which can run long, so opening a class to read a
          lesson or check the timetable never means scrolling past every open assignment. */}
      {hasClass && (
        <section className="section-block" aria-labelledby="my-classes">
          <h2 id="my-classes">Lớp đang học</h2>
          {/* Someone in many classes, often their own self-study ones, gets pages and a search box
              instead of a list that pushes the rest of the page several screens down. */}
          <PagedList
            pageSize={CLASSES_PER_PAGE}
            unit="lớp"
            searchLabel="Tìm lớp"
            items={agenda.classes.map((item) => {
              const owner = item.isSelfStudy
                ? "Lớp tự học của bạn"
                : `Giáo viên: ${item.teacherName || "chưa cập nhật"}`;
              return {
                key: item.id,
                text: `${item.name} ${owner}`,
                content: (
                  <>
                    <div>
                      <h3>
                        <Link href={`/classes/${item.id}`}>{item.name}</Link>
                      </h3>
                      <p className="item-meta">{owner}</p>
                      <UpcomingSession
                        slots={agenda.schedules.get(item.id)?.slots ?? []}
                        now={now}
                      />
                    </div>
                    <ClassWorkMeter progress={agenda.classProgress.get(item.id)} />
                  </>
                ),
              };
            })}
          />
        </section>
      )}
      {hasClass && (workRows.length > 0 || !hasOpenWork) && (
        <section className="section-block" aria-labelledby="open-work">
          <h2 id="open-work">{todayIds.size ? "Bài tập khác" : "Bài tập cần làm"}</h2>
          {hasOpenWork ? (
            <>
              <PagedList
                pageSize={WORK_PER_PAGE}
                unit="bài"
                searchLabel="Tìm bài tập"
                items={workRows}
              />
            </>
          ) : (
            <p className="muted">
              Không có bài nào đang chờ.
              {agenda.dueCardCount > 0 && " Ôn lại các thẻ đến hạn ở mục bên dưới nhé."}
            </p>
          )}
        </section>
      )}
      {(hasClass || agenda.dueCardCount > 0) && (
        <section className="section-block" aria-labelledby="review-title">
          <h2 id="review-title">Ôn lại và tiến độ</h2>
          <div className="button-row">
            <Link
              href="/review"
              className={buttonVariants({
                variant:
                  !todayHasAction && !hasOpenWork && agenda.dueCardCount > 0
                    ? "default"
                    : "outline",
              })}
            >
              Ôn tập ({agenda.dueCardCount}
              {agenda.hasMoreDueCards ? "+" : ""} thẻ)
            </Link>
            <Link href="/mistakes" className={buttonVariants({ variant: "outline" })}>
              Sổ lỗi
            </Link>
            <Link href="/progress" className={buttonVariants({ variant: "outline" })}>
              Tiến độ của tôi
            </Link>
          </div>
        </section>
      )}
      <nav className="page-more-links" aria-label="Liên kết khác">
        <Link href="/guide#learner-title" className={buttonVariants({ variant: "ghost" })}>
          Hướng dẫn
        </Link>
        <Link href="/settings/account" className={buttonVariants({ variant: "ghost" })}>
          Tài khoản
        </Link>
        <Link
          href={account.role === "teacher" ? "/teach" : "/teach/start"}
          className={buttonVariants({ variant: "ghost" })}
        >
          {account.role === "teacher" ? "Giảng dạy" : "Đăng ký giảng dạy"}
        </Link>
        <SignOutButton />
      </nav>
    </>
  );
}
