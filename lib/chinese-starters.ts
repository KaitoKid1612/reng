import hsk1Lesson01 from "@/content/starters/hsk1-01.json";
import hsk1Lesson02 from "@/content/starters/hsk1-02.json";
import hsk1Lesson03 from "@/content/starters/hsk1-03.json";
import hsk1Lesson04 from "@/content/starters/hsk1-04.json";
import hsk1Lesson05 from "@/content/starters/hsk1-05.json";
import hsk1Lesson06 from "@/content/starters/hsk1-06.json";
import hsk1Lesson07 from "@/content/starters/hsk1-07.json";
import hsk1Lesson08 from "@/content/starters/hsk1-08.json";
import hsk1Lesson09 from "@/content/starters/hsk1-09.json";
import hsk1Lesson10 from "@/content/starters/hsk1-10.json";
import hsk1Lesson11 from "@/content/starters/hsk1-11.json";
import hsk1Lesson12 from "@/content/starters/hsk1-12.json";
import hsk1Lesson13 from "@/content/starters/hsk1-13.json";
import hsk1Lesson14 from "@/content/starters/hsk1-14.json";
import hsk1Lesson15 from "@/content/starters/hsk1-15.json";
import { HSK1_COURSE_ID } from "@/lib/course-map";
import { teachingDraftSchema } from "@/lib/teaching-content";
import { generateTeachingSlides } from "@/lib/teaching-templates";

import type { TeachingDraft } from "@/lib/teaching-content";

export interface ChineseStarter {
  id: string;
  course: string;
  courseId: string;
  buttonLabel: string;
  draft: TeachingDraft;
}

// The starter files list only the slides shown in class. Every slide the template would build is
// recorded as generated, so building slides again in the editor adds slides for the teacher's own
// new words instead of the ones Reng left out on purpose.
function parseChineseStarter(file: unknown): TeachingDraft {
  const draft = teachingDraftSchema.parse(file);
  const { generatedSlides } = generateTeachingSlides({
    ...draft,
    content: { ...draft.content, slides: [] },
  });
  return { ...draft, authoring: { ...draft.authoring, generatedSlides } };
}

const HSK1_FILES: readonly unknown[] = [
  hsk1Lesson01,
  hsk1Lesson02,
  hsk1Lesson03,
  hsk1Lesson04,
  hsk1Lesson05,
  hsk1Lesson06,
  hsk1Lesson07,
  hsk1Lesson08,
  hsk1Lesson09,
  hsk1Lesson10,
  hsk1Lesson11,
  hsk1Lesson12,
  hsk1Lesson13,
  hsk1Lesson14,
  hsk1Lesson15,
];

// Chinese lessons written for Reng (schema v2): the 300 words of the official HSK 1 list, 15
// lessons, each using only words taught up to that lesson.
export const HSK1_STARTERS: readonly ChineseStarter[] = HSK1_FILES.map((file, index) => ({
  id: `${HSK1_COURSE_ID}-${String(index + 1).padStart(2, "0")}`,
  course: "Tiếng Trung HSK 1",
  courseId: HSK1_COURSE_ID,
  buttonLabel: `Tạo bài HSK 1 · ${index + 1} từ mẫu`,
  draft: parseChineseStarter(file),
}));

export function findChineseStarter(id: string) {
  return HSK1_STARTERS.find((starter) => starter.id === id);
}
