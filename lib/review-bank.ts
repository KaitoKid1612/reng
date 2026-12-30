import { parseAssignableQuestion } from "@/lib/assignment";
import { findFuriganaProblems } from "@/lib/lesson-draft";
import { lessonDraftSchema } from "@/lib/lesson-schema";

import type { LessonContent, LessonDraft } from "@/lib/lesson-schema";

export const BANK_LANGUAGES = ["ja-JP", "zh-Hans", "zh-Hant"] as const;
export type BankLanguage = (typeof BANK_LANGUAGES)[number];

const CHINESE_INPUT_MODES: readonly string[] = ["chinese", "pinyin"];

// A bank imported as JSON does not say which language it teaches, so the import names it. The
// exact Chinese grading profile is what gives a question Chinese grading and display; without
// it a Chinese bank would be graded and drawn as Japanese. Chinese words belong in lessons made
// with the Chinese editor, whose vocabulary has hanzi and pinyin fields; a Chinese bank carries
// questions only.
export function findBankLanguageProblems(content: LessonContent, language: BankLanguage) {
  const isChinese = language !== "ja-JP";
  const problems: string[] = [];
  for (const question of content.questions) {
    const hasChineseProfile = question.gradingProfile === "zh-exact-v1";
    const asksChineseInput =
      "inputMode" in question && CHINESE_INPUT_MODES.includes(question.inputMode);
    if (isChinese && !hasChineseProfile) {
      problems.push(`${question.id}: Chinese questions need gradingProfile "zh-exact-v1".`);
    }
    if (!isChinese && (hasChineseProfile || asksChineseInput)) {
      problems.push(`${question.id}: a Japanese bank cannot use Chinese grading or input.`);
    }
  }
  if (isChinese && content.vocab.length) {
    problems.push("A Chinese bank keeps vocab empty; teach its words in a Chinese lesson.");
  }
  return problems;
}

/** A bank file ready to load (npm run bank:sql); throws what needs fixing in one that is not. */
export function parseReviewBank(file: unknown, language: BankLanguage): LessonDraft {
  const bank = lessonDraftSchema.parse(file);
  // Learners see furigana as written, so a broken mark or one that shows the answer stops here.
  const furiganaProblems = findFuriganaProblems(bank.content.questions);
  if (furiganaProblems.length) {
    throw new Error(
      `Furigana needs fixing:\n${furiganaProblems
        .slice(0, 10)
        .map((problem) => problem.message)
        .join("\n")}`,
    );
  }
  const problems = findBankLanguageProblems(bank.content, language);
  if (problems.length) {
    throw new Error(`The bank does not fit ${language}:\n${problems.slice(0, 10).join("\n")}`);
  }
  // A question the classroom cannot assign would stay out of every daily set.
  bank.content.questions.forEach((question) => parseAssignableQuestion(question));
  return bank;
}
