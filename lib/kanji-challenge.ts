import { createLearnQuiz, shuffle } from "@/lib/kanji-learning";

import type { JlptKanji } from "@/lib/jlpt-kanji";
import type { LearnQuestion } from "@/lib/kanji-learning";

// The timed kanji challenge: as many questions as the learner can answer before the clock runs
// out. A right answer adds time and a point (two points once five in a row are right), a wrong one
// takes time away. An untimed mode asks a fixed number of questions instead.

export const CHALLENGE_SECONDS = 60;
export const TIME_BONUS_SECONDS = 2;
export const TIME_PENALTY_SECONDS = 3;
export const COMBO_FOR_DOUBLE = 5;
export const UNTIMED_QUESTIONS = 20;
// Questions dealt for one game: more than anyone answers in a minute with bonus time.
const DEALT_QUESTIONS = 90;
const CHARACTERS_PER_DEAL = 30;

export type ChallengeMode = "timed" | "untimed";

export interface ChallengeScore {
  points: number;
  right: number;
  wrong: number;
  combo: number;
  bestCombo: number;
  // Characters answered wrongly, once each, in the order they were missed.
  missed: string[];
}

export const EMPTY_SCORE: ChallengeScore = {
  points: 0,
  right: 0,
  wrong: 0,
  combo: 0,
  bestCombo: 0,
  missed: [],
};

/**
 * The questions of one game, in a random order: the learn quiz's three kinds (meaning, a word's
 * reading, the character from its name) for up to thirty characters at a time, dealt again from a
 * new shuffle until there are enough, so a small group still fills a minute.
 */
export function createChallengeQuestions(
  items: readonly JlptKanji[],
  pool: readonly JlptKanji[],
  random: () => number = Math.random,
): LearnQuestion[] {
  const questions: LearnQuestion[] = [];
  while (items.length > 0 && questions.length < DEALT_QUESTIONS) {
    const characters = shuffle(items, random).slice(0, CHARACTERS_PER_DEAL);
    questions.push(...shuffle(createLearnQuiz(characters, pool, random), random));
  }
  return questions.slice(0, DEALT_QUESTIONS);
}

/** The score after one answer, and the seconds it adds to (or takes from) the clock. */
export function applyAnswer(score: ChallengeScore, kanji: string, isRight: boolean) {
  if (isRight) {
    const combo = score.combo + 1;
    return {
      score: {
        ...score,
        points: score.points + (combo >= COMBO_FOR_DOUBLE ? 2 : 1),
        right: score.right + 1,
        combo,
        bestCombo: Math.max(score.bestCombo, combo),
      },
      seconds: TIME_BONUS_SECONDS,
    };
  }
  return {
    score: {
      ...score,
      wrong: score.wrong + 1,
      combo: 0,
      missed: score.missed.includes(kanji) ? score.missed : [...score.missed, kanji],
    },
    seconds: -TIME_PENALTY_SECONDS,
  };
}

/**
 * What the end of a timed game says about the record. A game just short of it names the distance:
 * that is the moment a learner presses "Chơi lại".
 */
export function describeRecord(points: number, previousBest: number) {
  if (points > previousBest) {
    return {
      isNew: true,
      text:
        previousBest > 0
          ? `Kỷ lục mới, hơn lần trước ${points - previousBest} điểm!`
          : "Kỷ lục đầu tiên của bạn!",
    };
  }
  if (previousBest === 0) {
    return { isNew: false, text: "Thử lại lần nữa để ghi kỷ lục đầu tiên nhé." };
  }
  if (points === previousBest) {
    return { isNew: false, text: `Bằng kỷ lục ${previousBest} điểm, thêm 1 điểm nữa là phá!` };
  }
  return {
    isNew: false,
    text: `Còn ${previousBest - points + 1} điểm nữa là phá kỷ lục ${previousBest}.`,
  };
}

/** Where a level's (or group's) best timed score is kept in the browser. */
export function bestScoreKey(level: string, groupId?: string) {
  return `reng:kanji-challenge:${level}${groupId ? `:${groupId}` : ""}`;
}
