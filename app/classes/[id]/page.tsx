import { cache } from "react";
import { PartyPopper, Video } from "lucide-react";
import Link from "next/link";

import {
  describeAssignmentKind,
  describeDue,
  describeWorkAction,
  WorkStatusBadge,
} from "@/components/classroom/assignment-labels";
import { ClassWorkMeter } from "@/components/classroom/class-work-meter";
import { CourseMap } from "@/components/classroom/course-map";
import { LeaveClassButton } from "@/components/classroom/leave-class-button";
import { JapaneseText } from "@/components/lessons/japanese-text";
import { buttonVariants } from "@/components/ui/button";
import { DayPanel } from "@/components/ui/day-panel";
import { LinkPending } from "@/components/ui/link-pending";
import { PagedList } from "@/components/ui/paged-list";
import { PageTabPanel, PageTabs } from "@/components/ui/page-tabs";
import { compareDueUrgency, practiceRetriesLeft } from "@/lib/assignment";
import { describeSlot, describeUpcomingSession } from "@/lib/class-schedule";
import { formatPercent } from "@/lib/grading/grade";
import { summarizeGrammarWeakPoints, WEAK_GRAMMAR_DAYS } from "@/lib/grammar-weak-points";
import { countClassWork } from "@/lib/learner-class-progress";
import { foldMissedDailySets } from "@/lib/learner-today";
import { getCurrentAccount, requireStudent } from "@/lib/server/account";
import { findClassGrammarLinks, hasClassGrammar } from "@/lib/server/class-grammar";
import { getClassSchedule } from "@/lib/server/class-schedule";
import { loadCourseMap } from "@/lib/server/course-map";
import { hasDailyRuns } from "@/lib/server/daily-history";
import { getStudentClassView } from "@/lib/server/learner";
import { loadOrNotFound } from "@/lib/server/pages";

import type { GrammarAnswer } from "@/lib/grammar-weak-points";
import type { LearnerAssignment } from "@/lib/server/learner";
import type { Metadata } from "next";

// Request-scoped, so the tab title and the page share one read.
const loadClassView = cache((userId: string, id: string) =>
  getStudentClassView(userId, id, new Date()),
);

export async function generateMetadata({ params }: ClassPageProps): Promise<Metadata> {
  const { id } = await params;
  const account = await getCurrentAccount();
  if (account) {
    try {
      return { title: (await loadClassView(account.id, id)).classRow.name };
    } catch {
      // Not a member: the generic title reveals nothing.
    }
  }
  return { title: "Lớp học" };
}

interface ClassPageProps {
  params: Promise<{ id: string }>;
}

// A daily set arrives every morning, so both lists come in short pages.
const WORK_PER_PAGE = 5;
const REVIEW_PER_PAGE = 8;

function isOpenWork(item: LearnerAssignment) {
  return item.status === "not_started" || item.status === "in_progress";
}

interface LearnerAssignmentItemProps {
  item: LearnerAssignment;
  now: Date;
  isFirst?: boolean;
  // Attempts left on a practice handed in below the pass mark; it stays as work to do.
  retriesLeft?: number;
}

function LearnerAssignmentItem({
  item,
  now,
  isFirst = false,
  retriesLeft = 0,
}: LearnerAssignmentItemProps) {
  const isToDo = isOpenWork(item) || retriesLeft > 0;
  // Submitted work opens on its results; a new attempt is one more deliberate tap from there.
  const path =
    item.status === "submitted"
      ? `/assignments/${item.assignment.id}/results`
      : `/assignments/${item.assignment.id}`;
  return (
    <>
      <div>
        <h3>
          <Link href={path}>{item.assignment.title}</Link>
        </h3>
        <p className="item-meta">
          {describeAssignmentKind(item.assignment)} · {describeDue(item.assignment.dueAt, now)}
          {item.latestPercent !== null && ` · điểm ${formatPercent(item.latestPercent)}`}
        </p>
      </div>
      <div className="button-row item-actions">
        <WorkStatusBadge status={item.status} retriesLeft={retriesLeft} />
        {isToDo && (
          <Link
            href={path}
            className={buttonVariants({ variant: isFirst ? "default" : "outline" })}
          >
            {describeWorkAction(item.status, retriesLeft)}
            <LinkPending />
          </Link>
        )}
      </div>
    </>
  );
}

interface NoOpenWorkProps {
  hasAssignments: boolean;
}

function NoOpenWork({ hasAssignments }: NoOpenWorkProps) {
  if (!hasAssignments) {
    return <p className="muted">Chưa có bài tập nào được giao.</p>;
  }
  return (
    <DayPanel
      titleId="class-work-done"
      headingLevel="h3"
      title="Bạn đã làm hết bài đang mở"
      picture={<PartyPopper size={56} strokeWidth={1.5} aria-hidden="true" />}
      text="Ôn lại một chút để nhớ lâu hơn nhé."
      actions={
        <>
          <Link href="/review" className={buttonVariants()}>
            Ôn tập
          </Link>
          <Link href="/mistakes" className={buttonVariants({ variant: "outline" })}>
            Mở sổ lỗi
          </Link>
        </>
      }
    />
  );
}

export default async function ClassPage({ params }: ClassPageProps) {
  const { id } = await params;
  const account = await requireStudent(`/classes/${id}`);
  const now = new Date();
  const view = await loadOrNotFound(loadClassView(account.id, id));
  const hasGrammar = await hasClassGrammar(account.id, id, now);
  // Membership was checked above, so the timetable is read only for a member.
  const [schedule, hasDaily, courseMap] = await Promise.all([
    getClassSchedule(view.classRow.id),
    hasDailyRuns(view.classRow.id),
    loadClassCourseMap(account.id, view.classRow.id, view.allLessons, now),
  ]);
  const weakGrammar = hasGrammar
    ? await loadWeakGrammar(account.id, view.classRow.id, courseMap.answers, now)
    : [];
  // Teaching lessons sit on the course map; review banks, exams and listening sets are listed apart.
  const reviewLessons = view.lessons.filter((lesson) => !lesson.isCourseLesson);
  const nextSession = describeUpcomingSession(schedule.slots, now);
  const hasSessionInfo = Boolean(view.classRow.meeting_url || nextSession || schedule.note);
  // Same order as Lớp của tôi: on-time work by deadline, then late work, missed daily sets folded.
  // A failed practice with attempts left stays here; a daily set below the pass mark does not.
  const retriesOf = (item: LearnerAssignment) =>
    view.dailyAssignmentIds.has(item.assignment.id) ? 0 : practiceRetriesLeft(item, now);
  const isToDo = (item: LearnerAssignment) => isOpenWork(item) || retriesOf(item) > 0;
  const { listed: openWork, missed: missedDaily } = foldMissedDailySets(
    view.assignments
      .filter(isToDo)
      .toSorted((first, second) =>
        compareDueUrgency(first.assignment.dueAt, second.assignment.dueAt, now),
      ),
    view.dailyAssignmentIds,
    now,
  );
  const missedDailyCount = missedDaily.get(view.classRow.id) ?? 0;
  const workProgress = countClassWork(
    view.assignments.map((item) => ({ classId: view.classRow.id, status: item.status })),
  ).get(view.classRow.id);
  const otherWork = view.assignments.filter((item) => !isToDo(item));
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>{view.classRow.name}</h1>
          <p>
            <Link href="/classes">Lớp của tôi</Link>
            {/* Only its owner sees a self-study class, and they set its lessons and work. */}
            {view.classRow.self_study && (
              <>
                {" · "}
                <Link href={`/teach/classes/${view.classRow.id}/assign`}>Giao bài cho mình</Link>
                {" · "}
                <Link href={`/teach/classes/${view.classRow.id}`}>Quản lý lớp</Link>
              </>
            )}
          </p>
        </div>
        {hasDaily && (
          <Link
            href={`/classes/${view.classRow.id}/daily-practice`}
            className={buttonVariants({ variant: "outline" })}
          >
            Điểm luyện tập hằng ngày
          </Link>
        )}
      </div>
      {hasSessionInfo && (
        <section className="feature-panel session-panel" aria-labelledby="class-session-title">
          <span className="today-first-icon" aria-hidden="true">
            <Video size={40} strokeWidth={1.5} />
          </span>
          <div>
            <h2 id="class-session-title">Buổi học online</h2>
            {nextSession && (
              <p>
                Buổi tới: <strong>{nextSession}</strong>
              </p>
            )}
            {schedule.slots.length > 0 && (
              <p className="small">
                Lịch hằng tuần: {schedule.slots.map(describeSlot).join(", ")}.
              </p>
            )}
            {schedule.note && <p className="small">{schedule.note}</p>}
          </div>
          {view.classRow.meeting_url && (
            <a
              href={view.classRow.meeting_url}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants()}
            >
              Vào Google Meet
            </a>
          )}
        </section>
      )}
      <PageTabs
        label="Các phần của lớp"
        // With nothing to hand in, the lesson to learn next is what the learner came for.
        startTab={openWork.length || missedDailyCount ? "bai-tap" : "bai-hoc"}
        tabs={[
          { id: "bai-tap", label: "Bài tập" },
          { id: "bai-hoc", label: "Bài học", count: view.lessons.length },
          ...(weakGrammar.length ? [{ id: "hay-sai", label: "Mẫu ngữ pháp hay sai" }] : []),
        ]}
      >
        <PageTabPanel id="bai-tap">
          <section className="section-block" aria-labelledby="class-assignments">
            <div className="section-title-row">
              <h2 id="class-assignments">Bài tập cần làm</h2>
              {workProgress && <ClassWorkMeter progress={workProgress} />}
            </div>
            {openWork.length || missedDailyCount ? (
              <PagedList
                pageSize={WORK_PER_PAGE}
                unit="bài"
                searchLabel="Tìm bài cần làm"
                items={[
                  ...openWork.map((item, index) => ({
                    key: item.assignment.id,
                    text: item.assignment.title,
                    content: (
                      <LearnerAssignmentItem
                        item={item}
                        now={now}
                        isFirst={index === 0}
                        retriesLeft={retriesOf(item)}
                      />
                    ),
                  })),
                  ...(missedDailyCount > 0
                    ? [
                        {
                          key: "missed-daily",
                          text: "Luyện tập hằng ngày đã lỡ",
                          content: (
                            <>
                              <div>
                                <h3>
                                  <Link href={`/classes/${view.classRow.id}/daily-practice`}>
                                    Luyện tập hằng ngày đã lỡ
                                  </Link>
                                </h3>
                                <p className="item-meta">{missedDailyCount} ngày chưa làm</p>
                              </div>
                              <div className="button-row item-actions">
                                <Link
                                  href={`/classes/${view.classRow.id}/daily-practice`}
                                  className={buttonVariants({ variant: "outline" })}
                                >
                                  Xem các ngày
                                </Link>
                              </div>
                            </>
                          ),
                        },
                      ]
                    : []),
                ]}
              />
            ) : (
              <NoOpenWork hasAssignments={view.assignments.length > 0} />
            )}
          </section>
          {otherWork.length > 0 && (
            <section className="section-block" aria-labelledby="done-assignments">
              <h2 id="done-assignments">Bài đã làm và bài khác</h2>
              <PagedList
                pageSize={WORK_PER_PAGE}
                unit="bài"
                searchLabel="Tìm bài đã làm, ví dụ 15/12"
                items={otherWork.map((item) => ({
                  key: item.assignment.id,
                  text: item.assignment.title,
                  content: <LearnerAssignmentItem item={item} now={now} />,
                }))}
              />
            </section>
          )}
        </PageTabPanel>
        <PageTabPanel id="bai-hoc">
          {courseMap.stages.length > 0 && (
            <section className="section-block" aria-labelledby="class-course-map">
              <h2 id="class-course-map">Lộ trình khóa học</h2>
              {hasGrammar && (
                <p className="small">
                  <Link href={`/grammar?class=${view.classRow.id}`}>
                    Tra ngữ pháp các bài của lớp
                  </Link>
                </p>
              )}
              <CourseMap
                classId={view.classRow.id}
                isJapanese={view.classRow.language_tag === "ja-JP"}
                stages={courseMap.stages}
                // Open lessons know their listening sets, so they come last and win.
                lessons={[...view.allLessons, ...view.lessons]}
              />
            </section>
          )}
          {/* With a course map, the review list only shows when the class has banks or exams. */}
          {(reviewLessons.length > 0 || !courseMap.stages.length) && (
            <section className="section-block" aria-labelledby="class-lessons">
              <h2 id="class-lessons">
                {courseMap.stages.length ? "Tài liệu ôn tập" : "Bài học đã mở"}
              </h2>
              {!courseMap.stages.length && hasGrammar && (
                <p className="small">
                  <Link href={`/grammar?class=${view.classRow.id}`}>
                    Tra ngữ pháp các bài của lớp
                  </Link>
                </p>
              )}
              {reviewLessons.length ? (
                <PagedList
                  pageSize={REVIEW_PER_PAGE}
                  unit="tài liệu"
                  searchLabel="Tìm tài liệu"
                  items={reviewLessons.map((lesson) => ({
                    key: lesson.lessonId,
                    text: lesson.title,
                    content: (
                      <>
                        <div>
                          <h3>{lesson.title}</h3>
                        </div>
                        <div className="button-row">
                          <Link
                            href={`/lessons/${lesson.lessonId}?version=${lesson.versionId}&class=${view.classRow.id}`}
                          >
                            {lesson.isCourseLesson ? "Đọc bài" : "Xem bộ câu"}
                          </Link>
                          {lesson.hasListening && (
                            <Link
                              href={`/listening/${lesson.lessonId}?version=${lesson.versionId}`}
                            >
                              Luyện nghe
                            </Link>
                          )}
                          {lesson.hasVocab && (
                            <>
                              <Link
                                href={`/vocabulary/${lesson.lessonId}?version=${lesson.versionId}`}
                              >
                                Flashcard
                              </Link>
                              <Link href={`/kanji/${lesson.lessonId}?version=${lesson.versionId}`}>
                                {view.classRow.language_tag === "ja-JP"
                                  ? "Luyện kanji"
                                  : "Luyện chữ Hán"}
                              </Link>
                            </>
                          )}
                        </div>
                      </>
                    ),
                  }))}
                />
              ) : (
                <p className="muted">Giáo viên chưa mở bài học nào cho lớp.</p>
              )}
              {!courseMap.stages.length && view.upcomingLessonCount > 0 && (
                <p className="small muted">
                  {view.upcomingLessonCount} bài sẽ mở theo lịch của lớp.
                </p>
              )}
            </section>
          )}
        </PageTabPanel>
        <PageTabPanel id="hay-sai">
          {weakGrammar.length > 0 && (
            <section className="section-block" aria-labelledby="weak-grammar">
              <h2 id="weak-grammar" className="visually-hidden">
                Mẫu ngữ pháp hay sai
              </h2>
              <p className="small muted">Từ bài đã làm trong {WEAK_GRAMMAR_DAYS} ngày qua.</p>
              <ul className="item-list weak-grammar-list">
                {weakGrammar.map((point) => (
                  <li key={point.id}>
                    <div>
                      <h3>
                        <JapaneseText text={point.link.pattern} />
                      </h3>
                      <p className="small muted">
                        Sai {point.wrong}/{point.attempts} lần · lần gần nhất{" "}
                        {point.isLastCorrect ? "đúng" : "sai"} · {point.link.lessonTitle}
                      </p>
                    </div>
                    <div className="button-row">
                      <Link href={point.link.href}>Ôn lại mẫu</Link>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </PageTabPanel>
      </PageTabs>
      {!view.classRow.self_study && (
        <section className="section-block section-end" aria-label="Rời lớp">
          <LeaveClassButton classId={view.classRow.id} />
        </section>
      )}
    </>
  );
}

// The course map of the class; a failed read leaves the map out and the review list in.
async function loadClassCourseMap(
  userId: string,
  classId: string,
  lessons: Parameters<typeof loadCourseMap>[2],
  now: Date,
) {
  try {
    return await loadCourseMap(userId, classId, lessons, now);
  } catch (error) {
    console.error("Course map failed", classId, error instanceof Error ? error.name : "unknown");
    return { stages: [], answers: [] as GrammarAnswer[] };
  }
}

// The class's grammar points this learner got wrong lately, each with its place in a class lesson.
// The answers come from the course map's read. A failed read only leaves the section out.
async function loadWeakGrammar(
  userId: string,
  classId: string,
  answers: readonly GrammarAnswer[],
  now: Date,
) {
  try {
    const links = await findClassGrammarLinks(userId, classId, now);
    const grammarAnswers = answers.filter((answer) =>
      answer.tags.some((tag) => tag.startsWith("grammar:")),
    );
    return summarizeGrammarWeakPoints(grammarAnswers, new Set(Object.keys(links))).map((point) => ({
      ...point,
      link: links[point.id],
    }));
  } catch (error) {
    console.error("Weak grammar failed", classId, error instanceof Error ? error.name : "unknown");
    return [];
  }
}
