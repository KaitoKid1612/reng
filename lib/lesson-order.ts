import { HSK1_COURSE_ID, N3_UNIT_COURSE_ID } from "@/lib/course-map";

/**
 * Order of a teacher's lessons: course by course in teaching order (Minna Shokyū I, then II, then
 * JLPT material from N5 up), then by the lesson's order in its course, then by title. Sorting by
 * order alone interleaves "Bài 1", "Mẹo N4 · 1" and a review bank that all have order 1.
 */
export interface OrderedLesson {
  courseId: string;
  orderNo: number;
  title: string;
}

function courseRank(courseId: string): [number, number] {
  const minna = /^minna-(\d+)$/.exec(courseId);
  if (minna) {
    return [0, Number(minna[1])];
  }
  // n5, n4, n4-grammar, n4-tips…: the lower JLPT level is studied first, so N5 comes before N4.
  const jlpt = /^n(\d)(?:$|-)/.exec(courseId);
  if (jlpt) {
    return [1, 10 - Number(jlpt[1])];
  }
  return [2, 0];
}

const collator = new Intl.Collator("vi", { numeric: true, sensitivity: "base" });

export function compareLessons(first: OrderedLesson, second: OrderedLesson) {
  const [firstGroup, firstLevel] = courseRank(first.courseId);
  const [secondGroup, secondLevel] = courseRank(second.courseId);
  return (
    firstGroup - secondGroup ||
    firstLevel - secondLevel ||
    // Within a level, the main course (n4) comes before its side courses (n4-grammar, n4-tips).
    collator.compare(first.courseId, second.courseId) ||
    first.orderNo - second.orderNo ||
    collator.compare(first.title, second.title)
  );
}

/** The heading of a course's group on the teacher's lesson list. */
export function courseGroupLabel(courseId: string) {
  const minna = /^minna-(\d+)$/.exec(courseId);
  if (minna) {
    const books: Record<string, string> = { "1": "Sơ cấp I", "2": "Sơ cấp II" };
    return `Minna no Nihongo ${books[minna[1]] ?? minna[1]}`;
  }
  const named: Record<string, string> = {
    [N3_UNIT_COURSE_ID]: "JLPT N3",
    "n4-grammar": "Tổng ôn ngữ pháp N4",
    "n4-tips": "Mẹo làm đề N4",
    [HSK1_COURSE_ID]: "Tiếng Trung HSK 1",
    chinese: "Bài soạn theo mẫu",
  };
  if (named[courseId]) {
    return named[courseId];
  }
  const jlpt = /^n(\d)$/.exec(courseId);
  return jlpt ? `JLPT N${jlpt[1]}` : "Bài khác";
}
