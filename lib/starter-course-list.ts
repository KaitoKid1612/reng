import { HSK1_STARTERS } from "@/lib/chinese-starters";
import { STARTER_COURSES } from "@/lib/starter-lessons";

import type { ChineseStarter } from "@/lib/chinese-starters";
import type { StarterLesson } from "@/lib/starter-lessons";
import type { TeachingLanguageTag } from "@/lib/teaching-language";

export interface LanguageStarterCourse {
  courseId: string;
  label: string;
  languageTag: TeachingLanguageTag;
  starters: readonly (StarterLesson | ChineseStarter)[];
}

const COURSES: readonly LanguageStarterCourse[] = [
  ...STARTER_COURSES.map((course) => ({ ...course, languageTag: "ja-JP" as const })),
  {
    courseId: HSK1_STARTERS[0].courseId,
    label: HSK1_STARTERS[0].course,
    languageTag: "zh-Hans",
    starters: HSK1_STARTERS,
  },
];

// The courses a class can take whole: only those written in the language and script it learns.
export function starterCoursesFor(languageTag: TeachingLanguageTag) {
  return COURSES.filter((course) => course.languageTag === languageTag);
}

export function isChineseStarter(
  starter: StarterLesson | ChineseStarter,
): starter is ChineseStarter {
  return "authoring" in starter.draft;
}
