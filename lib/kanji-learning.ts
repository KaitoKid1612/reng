import { buildReadingTraps } from "@/lib/reading-traps";

import type { JlptKanji, JlptKanjiLevelData } from "@/lib/jlpt-kanji";
import type { ReviewRating } from "@/lib/review-ratings";

// Learning new kanji a few at a time, as kanji apps do: study each character of a batch on its own
// screen, then a short quiz that asks a missed question again until it is answered, then the
// characters go into the learner's review schedule (srs_cards of kind kanji).
export const KANJI_BATCH_SIZE = 5;

// A quiz question is asked again this many questions later after a wrong answer.
const RETRY_GAP = 3;
const MAX_OPTIONS = 4;

/** The kanji of a level, or one of its groups, in the order of its groups: the learning order. */
export function learningOrderOf(data: JlptKanjiLevelData, groupId?: string) {
  return data.groups
    .filter((group) => !groupId || group.id === groupId)
    .flatMap((group) => data.items.filter((item) => item.group === group.id));
}

export interface KanjiBatch {
  items: JlptKanji[];
  // Where the next batch starts in the learning order, or null after its last character.
  nextFrom: number | null;
}

/**
 * The next characters to learn: from position `from` of the learning order, skipping the ones the
 * learner already has a review card for. When none is left after `from`, a character skipped
 * earlier is taken from the start, so a learner who jumped ahead still learns every character.
 */
export function pickKanjiBatch(
  order: readonly JlptKanji[],
  learned: ReadonlySet<string>,
  from = 0,
  size = KANJI_BATCH_SIZE,
): KanjiBatch {
  const start = Math.min(Math.max(0, Math.trunc(from)), order.length);
  const unlearned = [...order.keys()].filter((position) => !learned.has(order[position].kanji));
  const ahead = unlearned.filter((position) => position >= start);
  // The end of the order is a short batch, not one that starts the order again for a guest.
  const picked = (ahead.length ? ahead : unlearned).slice(0, size);
  const last = picked.at(-1);
  const nextFrom = last !== undefined && last + 1 < order.length ? last + 1 : null;
  return { items: picked.map((position) => order[position]), nextFrom };
}

export type LearnQuestionKind = "meaning" | "reading" | "glyph";

export const LEARN_QUESTION_PROMPTS: Record<LearnQuestionKind, string> = {
  meaning: "Chữ này nghĩa là gì?",
  reading: "Từ này đọc thế nào?",
  glyph: "Chữ nào đúng?",
};

export interface LearnQuestion {
  id: string;
  kind: LearnQuestionKind;
  kanji: string;
  // The character (meaning), the word to read (reading) or the Sino-Vietnamese name (glyph).
  prompt: string;
  // A word's meaning, or the character's meaning under its Sino-Vietnamese name.
  hint: string;
  options: string[];
  answerIndex: number;
}

/** The items in a random order (Fisher–Yates), with `random` passed in so tests can fix it. */
export function shuffle<T>(items: readonly T[], random: () => number) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

// The answer with up to three wrong options: the preferred ones (look-alikes, reading traps) first,
// then the same field of other characters, those of the batch before the rest of the level.
function withOptions(
  answer: string,
  preferred: readonly string[],
  fallback: readonly string[],
  random: () => number,
) {
  const distractors = [...new Set([...preferred, ...fallback])]
    .filter((value) => value !== answer)
    .slice(0, MAX_OPTIONS - 1);
  const options = shuffle([answer, ...distractors], random);
  return { options, answerIndex: options.indexOf(answer) };
}

export function meaningLabel(item: JlptKanji) {
  return `${item.hanViet.toLocaleUpperCase("vi")} – ${item.meaning}`;
}

// A word of two or more characters reads more like the exam than the character alone (土 → 土曜日).
function quizWord(item: JlptKanji) {
  return item.words.find((word) => [...word.written].length > 1) ?? item.words[0];
}

/**
 * Three questions for each character of a batch, a round of each kind: its meaning from the
 * character, the reading of one of its words, then the character from its name and meaning, with
 * look-alikes (土 / 士 / 工) as the wrong options.
 */
export function createLearnQuiz(
  batch: readonly JlptKanji[],
  pool: readonly JlptKanji[],
  random: () => number = Math.random,
): LearnQuestion[] {
  const others = (item: JlptKanji) => [
    ...shuffle(
      batch.filter((other) => other !== item),
      random,
    ),
    ...shuffle(
      pool.filter((other) => other !== item && !batch.includes(other)),
      random,
    ),
  ];
  const meaning = batch.map((item): LearnQuestion => {
    const choice = withOptions(
      meaningLabel(item),
      [],
      others(item).map((other) => meaningLabel(other)),
      random,
    );
    return {
      id: `meaning:${item.kanji}`,
      kind: "meaning",
      kanji: item.kanji,
      prompt: item.kanji,
      hint: "",
      ...choice,
    };
  });
  const reading = batch.map((item): LearnQuestion => {
    const word = quizWord(item);
    const choice = withOptions(
      word.reading,
      buildReadingTraps(word.reading, MAX_OPTIONS - 1, random),
      others(item).map((other) => quizWord(other).reading),
      random,
    );
    return {
      id: `reading:${item.kanji}`,
      kind: "reading",
      kanji: item.kanji,
      prompt: word.written,
      hint: word.meaning,
      ...choice,
    };
  });
  const glyph = batch.map((item): LearnQuestion => {
    const choice = withOptions(
      item.kanji,
      shuffle(
        (item.lookalikes ?? []).map((lookalike) => lookalike.kanji),
        random,
      ),
      others(item).map((other) => other.kanji),
      random,
    );
    return {
      id: `glyph:${item.kanji}`,
      kind: "glyph",
      kanji: item.kanji,
      prompt: item.hanViet.toLocaleUpperCase("vi"),
      hint: item.meaning,
      ...choice,
    };
  });
  return [...shuffle(meaning, random), ...shuffle(reading, random), ...shuffle(glyph, random)];
}

export interface LearnQuizState {
  queue: LearnQuestion[];
  // The option picked for the question at the front of the queue, once checked.
  picked: number | null;
  // Wrong answers of each character during the quiz.
  misses: Record<string, number>;
  answeredCount: number;
}

export type LearnQuizAction = { type: "answer"; index: number } | { type: "next" };

export function startLearnQuiz(questions: readonly LearnQuestion[]): LearnQuizState {
  return { queue: [...questions], picked: null, misses: {}, answeredCount: 0 };
}

export function learnQuizReducer(state: LearnQuizState, action: LearnQuizAction): LearnQuizState {
  const [current, ...rest] = state.queue;
  if (!current) {
    return state;
  }
  if (action.type === "answer") {
    if (state.picked !== null) {
      return state;
    }
    const isCorrect = action.index === current.answerIndex;
    return {
      ...state,
      picked: action.index,
      answeredCount: state.answeredCount + 1,
      misses: isCorrect
        ? state.misses
        : { ...state.misses, [current.kanji]: (state.misses[current.kanji] ?? 0) + 1 },
    };
  }
  if (state.picked === null) {
    return state;
  }
  // A missed question comes back a few questions later, until it is answered right.
  const queue =
    state.picked === current.answerIndex
      ? rest
      : [...rest.slice(0, RETRY_GAP), current, ...rest.slice(RETRY_GAP)];
  return { ...state, queue, picked: null };
}

/**
 * The first rating of a newly learned character: remembered when the quiz never missed it, hard
 * after one miss, forgotten after more, so the review schedule brings the weak ones back sooner.
 */
export function learnedRating(misses: number): ReviewRating {
  if (misses === 0) {
    return 3;
  }
  return misses === 1 ? 2 : 1;
}

/**
 * Stars for a finished exercise (a character written, a game played): three when every item was
 * right the first time, two when at most one was missed or 70% were right first, else one.
 */
export function starsFor(firstTry: number, total: number) {
  if (firstTry >= total) {
    return 3;
  }
  return total - firstTry <= 1 || firstTry / total >= 0.7 ? 2 : 1;
}
