import { z } from "zod";

import type { LessonQuestion } from "@/lib/lesson-schema";

export const LIVE_QUESTION_COUNTS = [5, 10, 15] as const;
export const LIVE_SECONDS = [10, 20, 30] as const;
export const LIVE_PHASES = ["lobby", "question", "reveal", "finished"] as const;
export type LivePhase = (typeof LIVE_PHASES)[number];
export const LIVE_ACTIONS = ["start", "reveal", "next", "finish"] as const;
export type LiveAction = (typeof LIVE_ACTIONS)[number];
// Phones ask this often; the shared screen a little more often so the count of answers moves.
export const LIVE_PLAYER_POLL_MS = 1500;
export const LIVE_HOST_POLL_MS = 1000;
const MAX_OPTIONS = 6;

// The round sizes a teacher can pick for a lesson with this many eligible questions. A size
// larger than the lesson plays every question, so only the first such size is offered: two
// buttons that both say "8 câu" would be the same round.
export function liveCountOptions(eligible: number) {
  const fits = LIVE_QUESTION_COUNTS.filter((count) => count < eligible);
  const all = LIVE_QUESTION_COUNTS.find((count) => count >= eligible);
  return [...fits, ...(all ? [all] : [])].map((count) => ({
    count,
    shown: Math.min(count, eligible),
  }));
}

// What the round keeps of a question: the key stays on the server until the answer is shown.
export const liveQuestionSchema = z.object({
  id: z.string(),
  instruction: z.string().optional(),
  prompt: z.string(),
  options: z.array(z.string()).min(2).max(MAX_OPTIONS),
  answer: z.number().int().nonnegative(),
  explain: z.string(),
});
export type LiveQuestion = z.infer<typeof liveQuestionSchema>;

// One tap answers on a phone in a few seconds: single-choice questions without a passage, a
// picture or a recording, and with few enough options to show as big buttons.
export function toLiveQuestion(question: LessonQuestion): LiveQuestion | null {
  if (
    question.type !== "choice" ||
    question.multiple ||
    question.answer.length !== 1 ||
    question.passage ||
    question.image ||
    question.options.length > MAX_OPTIONS
  ) {
    return null;
  }
  return {
    id: question.id,
    ...(question.instruction ? { instruction: question.instruction } : {}),
    prompt: question.prompt,
    options: question.options,
    answer: question.answer[0],
    explain: question.explain,
  };
}

// A different draw for each round, spread over the lesson, then shown in lesson order so the
// round follows the order the class learned the points in.
export function pickLiveQuestions(
  questions: readonly LessonQuestion[],
  count: number,
  random: () => number = Math.random,
) {
  const eligible = questions.flatMap((question) => toLiveQuestion(question) ?? []);
  const take = Math.min(count, eligible.length);
  const picked = new Set<number>();
  for (let slot = 0; slot < take; slot++) {
    // One question from each equal stretch of the lesson.
    const start = Math.floor((slot * eligible.length) / take);
    const end = Math.floor(((slot + 1) * eligible.length) / take);
    picked.add(start + Math.floor(random() * (end - start)));
  }
  return [...picked].sort((first, second) => first - second).map((index) => eligible[index]);
}

export interface LiveAnswerRow {
  userId: string;
  questionIndex: number;
  choice: number;
  isCorrect: boolean;
  points: number;
}

// An answer with its time, which tells the misses summary when each question was open.
export interface LiveTimedAnswer extends LiveAnswerRow {
  answeredAt: string;
}

export interface LivePlayerRow {
  userId: string;
  name: string;
  joinedAt: string;
}

export interface LiveStanding {
  userId: string;
  name: string;
  points: number;
  correct: number;
  rank: number;
}

// Points first, then right answers; equal scores share a rank (1, 2, 2, 4).
export function rankLivePlayers(
  players: readonly LivePlayerRow[],
  answers: readonly LiveAnswerRow[],
): LiveStanding[] {
  const totals = new Map(players.map((player) => [player.userId, { points: 0, correct: 0 }]));
  for (const answer of answers) {
    const total = totals.get(answer.userId);
    if (total) {
      total.points += answer.points;
      total.correct += answer.isCorrect ? 1 : 0;
    }
  }
  const sorted = players
    .map((player) => ({
      userId: player.userId,
      name: player.name,
      ...(totals.get(player.userId) ?? { points: 0, correct: 0 }),
    }))
    .sort(
      (first, second) =>
        second.points - first.points ||
        second.correct - first.correct ||
        first.name.localeCompare(second.name, "vi"),
    );
  return sorted.map((standing, index) => {
    const firstEqual = sorted.findIndex(
      (other) => other.points === standing.points && other.correct === standing.correct,
    );
    return { ...standing, rank: (firstEqual === -1 ? index : firstEqual) + 1 };
  });
}

// How many picked each option, for the bars shown with the answer.
export function countLiveChoices(
  answers: readonly LiveAnswerRow[],
  questionIndex: number,
  optionCount: number,
) {
  const counts = Array.from({ length: optionCount }, () => 0);
  for (const answer of answers) {
    if (answer.questionIndex === questionIndex && answer.choice < optionCount) {
      counts[answer.choice] += 1;
    }
  }
  return counts;
}

// The questions the class should go over after a round: the ones most players missed (wrong or
// unanswered), with the answer and the wrong option most of them picked. A player counts for a
// question only once they were in the room: they answered it, or joined before its first answer
// (for a question nobody answered, before the first answer to a later one). When the round was
// finished while the last question's clock was still running, only those who answered it count.
export function summarizeLiveMisses(
  questions: readonly LiveQuestion[],
  answers: readonly LiveTimedAnswer[],
  players: readonly Pick<LivePlayerRow, "userId" | "joinedAt">[],
  asked: number,
  { limit = 3, lastCutShort = false }: { limit?: number; lastCutShort?: boolean } = {},
) {
  const askedQuestions = questions.slice(0, asked);
  const firstAnswerAt = askedQuestions.map((_, index) => {
    const times = answers
      .filter((answer) => answer.questionIndex === index)
      .map((answer) => Date.parse(answer.answeredAt));
    return times.length > 0 ? Math.min(...times) : null;
  });
  return askedQuestions
    .map((question, index) => {
      const mine = answers.filter((answer) => answer.questionIndex === index);
      const answeredBy = new Set(mine.map((answer) => answer.userId));
      const openedAt = firstAnswerAt.slice(index).find((time) => time !== null) ?? null;
      const isCutShort = lastCutShort && index === asked - 1;
      const present = players.filter(
        (player) =>
          answeredBy.has(player.userId) ||
          (!isCutShort && (openedAt === null || Date.parse(player.joinedAt) <= openedAt)),
      ).length;
      const wrong = countLiveChoices(
        mine.filter((answer) => !answer.isCorrect),
        index,
        question.options.length,
      );
      const most = Math.max(0, ...wrong);
      return {
        index,
        instruction: question.instruction ?? null,
        prompt: question.prompt,
        answer: question.options[question.answer] ?? "",
        present,
        missed: present - mine.filter((answer) => answer.isCorrect).length,
        commonWrong: most > 0 ? (question.options[wrong.indexOf(most)] ?? null) : null,
      };
    })
    .filter((question) => question.missed > 0)
    .sort((a, b) => b.missed - a.missed || a.index - b.index)
    .slice(0, limit);
}

export const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;
