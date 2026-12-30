import rengExamSets from "@/content/jlpt/reng-exam-sets.json";

const EXAM_TAG = /^(?:official|reng-exam):/u;
// The N5 exam bank was written before the reng-exam: tag; Reng's fixed exams name its questions.
const FIXED_EXAM_QUESTION_IDS = new Set(rengExamSets.exams.flatMap((exam) => exam.questionIds));

interface FirstQuestion {
  id: string;
  tags: readonly string[];
}

/**
 * Whether a lesson is there to be taken as mock exams, told from its first question: a whole JLPT
 * test or a bank of Reng exams. A review bank that can also fill an exam (the N4 daily bank) is not.
 */
export function isMockExamLesson(firstQuestion: FirstQuestion | null) {
  return (
    firstQuestion !== null &&
    (FIXED_EXAM_QUESTION_IDS.has(firstQuestion.id) ||
      firstQuestion.tags.some((tag) => EXAM_TAG.test(tag)))
  );
}
