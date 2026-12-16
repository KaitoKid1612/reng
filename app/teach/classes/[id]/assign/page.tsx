import Link from "next/link";

import { AssignmentForm } from "@/components/teach/assignment-form";
import { ClassLessonForm } from "@/components/teach/class-lesson-form";
import { JlptExamForm } from "@/components/teach/jlpt-exam-form";
import { PinVersionButton } from "@/components/teach/pin-version-button";
import { StarterCourseForm } from "@/components/teach/starter-course-form";
import n3WeekOne from "@/content/assessments/n3-weekly-check-01.json";
import { testQuestionInputSchema } from "@/lib/assignment";
import { N3_UNIT_COURSE_ID } from "@/lib/course-map";
import {
  countJlptSections,
  examTitle,
  fillsJlptTest,
  isOfficialTest,
  JLPT_LEVELS,
  mainJlptLevel,
  officialTestLevel,
} from "@/lib/jlpt";
import { requireTeacher } from "@/lib/server/account";
import { asksLikeJlptTest } from "@/lib/jlpt-parts";
import { listAssignablePracticeQuestions } from "@/lib/server/assignments";
import { getTeacherClass, listClassLessons, listOwnedLessons } from "@/lib/server/classes";
import { loadOrNotFound } from "@/lib/server/pages";
import { STARTER_COURSES, starterFingerprint } from "@/lib/starter-lessons";
import { formatStudyDateTime, shiftStudyDay, toStudyDay } from "@/lib/study-days";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Giao bài" };

interface AssignPageProps {
  params: Promise<{ id: string }>;
}

export default async function AssignPage({ params }: AssignPageProps) {
  const { id } = await params;
  const account = await requireTeacher(`/teach/classes/${id}/assign`);
  const classRow = await loadOrNotFound(getTeacherClass(account.id, id));
  const [ownedLessons, classLessons] = await Promise.all([
    listOwnedLessons(account.id),
    listClassLessons(classRow.id),
  ]);
  // A lesson published again (for example with listening questions added) only offers its new
  // questions once the class uses that version, so the newer version is pointed out here.
  const latestVersionNo = new Map(
    ownedLessons.map((lesson) => [
      lesson.id,
      lesson.versions.find((version) => version.id === lesson.publishedVersionId)?.version_no ??
        null,
    ]),
  );
  const newerVersion = (lesson: { lessonId: string; versionNo: number }) => {
    const latest = latestVersionNo.get(lesson.lessonId) ?? null;
    return latest !== null && latest > lesson.versionNo ? latest : null;
  };
  // Two lessons of a class may share a title (two copies of one starter); the select then names
  // each by its place in the class.
  const titleCount = new Map<string, number>();
  for (const lesson of classLessons) {
    titleCount.set(lesson.title, (titleCount.get(lesson.title) ?? 0) + 1);
  }
  const optionLabel = (lesson: { title: string; orderNo: number }) =>
    (titleCount.get(lesson.title) ?? 0) > 1
      ? `${lesson.title} (thứ tự ${lesson.orderNo} trong lớp)`
      : lesson.title;
  const assignableLessons = await Promise.all(
    classLessons.map(async (lesson) => {
      const questions = await listAssignablePracticeQuestions(classRow.id, lesson.lessonId);
      return {
        lessonId: lesson.lessonId,
        title: lesson.title,
        label: optionLabel(lesson),
        versionNo: lesson.versionNo,
        newerVersionNo: newerVersion(lesson),
        testPreset:
          lesson.courseId === N3_UNIT_COURSE_ID && lesson.lessonOrder === 1
            ? n3WeekOne.map((entry) => {
                const question = testQuestionInputSchema.parse(entry);
                if (question.type !== "choice") {
                  throw new Error("The N3 week one preset must contain choice questions.");
                }
                return { ...question, passage: question.passage ?? "" };
              })
            : undefined,
        questions: questions.map((question) => ({
          id: question.id,
          type: question.type,
          prompt: question.prompt,
          points: question.points,
          tags: question.tags,
        })),
        // A mock exam takes only the questions asked as the real test asks them.
        jlptSections: countJlptSections(questions.filter(asksLikeJlptTest)),
        // A bank written in the test's parts gives exams of the real test's size at these levels.
        fullTestLevels: JLPT_LEVELS.filter((level) =>
          fillsJlptTest(questions.filter(asksLikeJlptTest), level),
        ),
        officialLevel: isOfficialTest(questions) ? (officialTestLevel(questions) ?? "N5") : null,
        taggedLevel: mainJlptLevel(questions),
      };
    }),
  );
  // How much of each starter course the class already has, from the lessons' starter fingerprints.
  const classLessonIds = new Set(classLessons.map((lesson) => lesson.lessonId));
  const fingerprintsInClass = new Set(
    ownedLessons.flatMap((lesson) =>
      classLessonIds.has(lesson.id) && lesson.creationFingerprint
        ? [lesson.creationFingerprint]
        : [],
    ),
  );
  const starterCourses = STARTER_COURSES.map((course) => ({
    courseId: course.courseId,
    label: course.label,
    total: course.starters.length,
    inClass: course.starters.filter((starter) =>
      fingerprintsInClass.has(starterFingerprint(starter)),
    ).length,
  }));
  // A class named for a level ("Ôn N3") starts on that level's course, else on the first course
  // the class has not finished.
  const level = /\bN[1-5]\b/i.exec(classRow.name)?.[0].toUpperCase();
  const defaultCourseId = (
    (level && starterCourses.find((course) => course.label.includes(level))) ||
    starterCourses.find((course) => course.inClass < course.total) ||
    starterCourses[0]
  ).courseId;
  const now = new Date();
  // A mock exam stays open a week by default, until 23:59 Vietnam time.
  const examDueAt = new Date(`${shiftStudyDay(toStudyDay(now), 7)}T23:59:00+07:00`).toISOString();
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Giao bài: {classRow.name}</h1>
          <p>
            <Link href={`/teach/classes/${classRow.id}`}>Theo dõi lớp</Link>
            {classRow.language_tag === "ja-JP" && (
              <>
                {" · "}
                <a href="#jlpt-exam-title">Tạo đề thi thử JLPT</a>
              </>
            )}
          </p>
        </div>
      </div>
      <section className="section-block" aria-labelledby="class-content-title">
        <h2 id="class-content-title">Nội dung lớp</h2>
        {classLessons.length > 0 && (
          <ul className="item-list">
            {classLessons.map((lesson) => (
              <li key={lesson.lessonId}>
                <div>
                  <span>
                    {lesson.orderNo}. {lesson.title}
                  </span>
                  <span className="item-meta">
                    {" "}
                    Mở từ {formatStudyDateTime(lesson.availableAt)}
                    {newerVersion(lesson) !== null && " · đã có bản mới hơn, lớp chưa dùng"}
                  </span>
                </div>
                {newerVersion(lesson) !== null && (
                  <PinVersionButton
                    classId={classRow.id}
                    className={classRow.name}
                    lessonId={lesson.lessonId}
                    label="Cập nhật lớp lên bản mới nhất"
                    isPrimary
                  />
                )}
              </li>
            ))}
          </ul>
        )}
        {classRow.language_tag === "ja-JP" && classRow.active && (
          <StarterCourseForm
            classId={classRow.id}
            courses={starterCourses}
            defaultCourseId={defaultCourseId}
            defaultStartsAt={now.toISOString()}
          />
        )}
        <ClassLessonForm
          classId={classRow.id}
          lessons={ownedLessons}
          classLessons={classLessons}
          classLanguageTag={classRow.language_tag}
          nextOrderNo={Math.max(0, ...classLessons.map((lesson) => lesson.orderNo)) + 1}
          defaultAvailableAt={new Date().toISOString()}
        />
      </section>
      <section className="section-block" aria-labelledby="new-assignment-title">
        <h2 id="new-assignment-title">Giao bài tập</h2>
        <AssignmentForm
          classId={classRow.id}
          classPassScore={classRow.pass_score}
          languageTag={classRow.language_tag}
          lessons={assignableLessons}
        />
      </section>
      {classRow.language_tag === "ja-JP" && (
        <section className="section-block" aria-labelledby="jlpt-exam-title">
          <h2 id="jlpt-exam-title">Thi thử JLPT</h2>
          <JlptExamForm
            classId={classRow.id}
            lessons={assignableLessons
              .filter((lesson) => lesson.questions.length > 0)
              .map((lesson) => ({
                lessonId: lesson.lessonId,
                title: lesson.title,
                label: lesson.label,
                sections: lesson.jlptSections,
                officialLevel: lesson.officialLevel,
                taggedLevel: lesson.taggedLevel,
                fullTestLevels: lesson.fullTestLevels,
              }))}
            defaultDueAt={examDueAt}
            defaultTitles={{
              N5: examTitle("N5", now),
              N4: examTitle("N4", now),
              N3: examTitle("N3", now),
            }}
          />
        </section>
      )}
    </>
  );
}
