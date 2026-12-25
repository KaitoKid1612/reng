import "server-only";

import { z } from "zod";

import { withAcceptedVariants } from "@/lib/answer-variants";
import {
  describeCorrectAnswer,
  describeRawAnswer,
  hasFeedbackTimeArrived,
  isListeningQuestion,
  parseSnapshotQuestion,
  toQuestionView,
  toStoredRawAnswer,
} from "@/lib/assignment";
import { describeParticleSlip, gradeQuestion } from "@/lib/grading/grade";
import {
  KANJI_LEVEL_LABELS,
  kanjiDeckSource,
  kanjiLevelOfSource,
  toKanjiStudyWord,
} from "@/lib/jlpt-kanji";
import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";
import { masteryStageOf } from "@/lib/kanji-mastery";
import { parseRawAnswer } from "@/lib/grading/raw-answer";
import { findClassLessonVersions, loadAccessibleLessonVersion } from "@/lib/server/lesson-access";
import { toStudyWords } from "@/lib/study-words";
import { isTeachingVersion, LANGUAGE_LABELS } from "@/lib/teaching-content";
import { listAssignmentsByIds } from "@/lib/server/assignments";
import {
  callReadRpc,
  callRpc,
  createServiceClient,
  selectEveryPageIn,
  selectOptional,
  selectRows,
  selectRowsIn,
  ServiceError,
} from "@/lib/server/supabase";
import {
  createSchedulerState,
  parseSchedulerState,
  ratingForMistake,
  scheduleReview,
  SCHEDULER_VERSION,
  updateMistakeProgress,
} from "@/lib/srs";

import type { AcceptedVariant } from "@/lib/answer-variants";
import type { QuestionView } from "@/lib/assignment";
import type { KanjiLevel } from "@/lib/jlpt-kanji";
import type { MasteryStage } from "@/lib/kanji-mastery";
import type { ReviewRating } from "@/lib/review-ratings";
import type { StudyWord } from "@/lib/study-words";

const timestamp = z.iso.datetime({ offset: true });
export const MAX_SESSION_CARDS = 50;
// Due rows are read a page at a time: a page of cards the learner can no longer open (a class left,
// a lesson removed) must not hide the due cards behind it. The page cap bounds one request.
const DUE_PAGE_SIZE = 200;
const MAX_DUE_PAGES = 5;

const cardRowSchema = z.object({
  item_type: z.enum(["vocab", "kanji", "mistake"]),
  source_id: z.string(),
  item_id: z.string(),
  scheduler_version: z.string(),
  scheduler_state: z.unknown(),
  due: timestamp,
  correct_streak: z.number().int(),
  resolved_at: timestamp.nullable(),
  revision: z.number().int(),
});

type CardRow = z.infer<typeof cardRowSchema>;

const CARD_COLUMNS =
  "item_type, source_id, item_id, scheduler_version, scheduler_state, due, correct_streak, resolved_at, revision";

type VocabItem = StudyWord;

export interface VocabReviewCard {
  kind: "vocab";
  lessonId: string;
  lessonTitle: string;
  vocab: VocabItem;
  revision: number;
}

export interface KanjiReviewCard {
  kind: "kanji";
  level: KanjiLevel;
  deckTitle: string;
  vocab: VocabItem;
  revision: number;
}

export interface MistakeReviewCard {
  kind: "mistake";
  assignmentId: string;
  assignmentTitle: string;
  view: QuestionView;
  revision: number;
  correctStreak: number;
}

export type ReviewCard = VocabReviewCard | KanjiReviewCard | MistakeReviewCard;

/** The kanji of a level as flashcards, or undefined for a character the level does not list. */
function findKanjiWord(level: KanjiLevel, kanji: string) {
  const item = KANJI_LEVEL_DATA[level].items.find((entry) => entry.kanji === kanji);
  return item ? toKanjiStudyWord(item) : undefined;
}

// A flashcard link names the version it was opened from (the class page or the lesson being read).
// Without one, or when the reader may not open it, the reader's class version is used; public
// lessons and their owner otherwise read the newest published version.
async function loadVocabVersion(
  userId: string | null,
  lessonId: string,
  versionId: string | undefined,
  now: Date,
) {
  const requested = versionId
    ? await loadAccessibleLessonVersion(lessonId, versionId, userId)
    : undefined;
  if (requested) {
    return requested;
  }
  const classVersionId = userId
    ? (await findClassLessonVersions(userId, [lessonId], now)).get(lessonId)
    : undefined;
  return loadAccessibleLessonVersion(lessonId, classVersionId, userId);
}

async function loadVocabDecks(userId: string, lessonIds: readonly string[], now: Date) {
  const decks = new Map<string, { title: string; vocab: VocabItem[] }>();
  const classVersions = await findClassLessonVersions(userId, lessonIds, now);
  await Promise.all(
    [...new Set(lessonIds)].map(async (lessonId) => {
      const version = await loadAccessibleLessonVersion(
        lessonId,
        classVersions.get(lessonId),
        userId,
      );
      if (version) {
        decks.set(lessonId, { title: version.title, vocab: toStudyWords(version) });
      }
    }),
  );
  return decks;
}

interface MistakeSource {
  assignmentId: string;
  title: string;
  isVisible: boolean;
  feedbackAt: string | null;
  questions: ReturnType<typeof parseSnapshotQuestion>[];
}

// Answers teachers accepted on any practice set of these lessons (public.answer_variants).
async function loadAcceptedVariants(lessonIds: readonly string[]) {
  const rows = await selectEveryPageIn(
    lessonIds,
    (chunk, from, to) =>
      createServiceClient()
        .from("answer_variants")
        .select("lesson_id, question_id, prompt, variant")
        .in("lesson_id", chunk)
        .order("accepted_at")
        .order("question_id")
        .order("variant")
        .range(from, to),
    z.object({
      lesson_id: z.string(),
      question_id: z.string(),
      prompt: z.string(),
      variant: z.string(),
    }),
  );
  const variants = new Map<string, AcceptedVariant[]>();
  for (const row of rows) {
    const ofLesson = variants.get(row.lesson_id) ?? [];
    ofLesson.push({ questionId: row.question_id, prompt: row.prompt, variant: row.variant });
    variants.set(row.lesson_id, ofLesson);
  }
  return variants;
}

interface MistakeCardKey {
  assignmentId: string;
  questionId: string;
}

function toMistakeKey(row: Pick<CardRow, "source_id" | "item_id">): MistakeCardKey {
  return { assignmentId: row.source_id, questionId: row.item_id };
}

// The assignments of some mistake cards with the questions of those cards, in three reads however
// many assignments there are: a learner with a daily set each morning has cards from dozens.
// Mistakes from tests stay hidden until the assignment's feedback time.
async function loadMistakeSources(keys: readonly MistakeCardKey[], now: Date) {
  const assignments = await listAssignmentsByIds([...new Set(keys.map((key) => key.assignmentId))]);
  const visible = new Map(
    assignments
      .filter((assignment) => hasFeedbackTimeArrived(assignment, now))
      .map((assignment) => [assignment.id, assignment]),
  );
  const wanted = keys.filter((key) => visible.has(key.assignmentId));
  const practiceLessons = [...visible.values()]
    .filter((assignment) => assignment.mode === "practice")
    .map((assignment) => assignment.lessonId);
  const [rows, variants] = await Promise.all([
    wanted.length
      ? callReadRpc(
          "mistake_questions",
          {
            p_cards: wanted.map((key) => ({
              assignment_id: key.assignmentId,
              question_id: key.questionId,
            })),
          },
          z.array(z.object({ assignment_id: z.uuid(), question_snapshot: z.unknown() })),
        )
      : [],
    loadAcceptedVariants(practiceLessons),
  ]);
  const snapshots = Map.groupBy(rows, (row) => row.assignment_id);
  return new Map<string, MistakeSource>(
    assignments.map((assignment) => {
      const accepted =
        assignment.mode === "practice" ? (variants.get(assignment.lessonId) ?? []) : [];
      return [
        assignment.id,
        {
          assignmentId: assignment.id,
          title: assignment.title,
          isVisible: visible.has(assignment.id),
          feedbackAt: assignment.feedbackPolicy === "after_due" ? assignment.dueAt : null,
          questions: (snapshots.get(assignment.id) ?? []).map((row) =>
            parseSnapshotQuestion(withAcceptedVariants(row.question_snapshot, accepted)),
          ),
        },
      ];
    }),
  );
}

// Reviewing a mistake is practice: its clip plays as often as needed, whatever the assignment
// allowed, so a learner who could not make it out can listen again before answering.
function withoutListenLimit(view: QuestionView): QuestionView {
  return view.type === "listen" || view.type === "dictation" ? { ...view, maxListens: null } : view;
}

async function toReviewCards(userId: string, rows: readonly CardRow[], now: Date) {
  const [decks, sources] = await Promise.all([
    loadVocabDecks(
      userId,
      rows.filter((row) => row.item_type === "vocab").map((row) => row.source_id),
      now,
    ),
    loadMistakeSources(rows.filter((row) => row.item_type === "mistake").map(toMistakeKey), now),
  ]);
  const cards: ReviewCard[] = [];
  for (const row of rows) {
    if (row.item_type === "vocab") {
      const deck = decks.get(row.source_id);
      const vocab = deck?.vocab.find((item) => item.id === row.item_id);
      if (deck && vocab) {
        cards.push({
          kind: "vocab",
          lessonId: row.source_id,
          lessonTitle: deck.title,
          vocab,
          revision: row.revision,
        });
      }
      continue;
    }
    if (row.item_type === "kanji") {
      const level = kanjiLevelOfSource(row.source_id);
      const vocab = level ? findKanjiWord(level, row.item_id) : undefined;
      if (level && vocab) {
        cards.push({
          kind: "kanji",
          level,
          deckTitle: `Kanji ${KANJI_LEVEL_LABELS[level]}`,
          vocab,
          revision: row.revision,
        });
      }
      continue;
    }
    const source = sources.get(row.source_id);
    const question = source?.questions.find((item) => item.id === row.item_id);
    if (source?.isVisible && question) {
      cards.push({
        kind: "mistake",
        assignmentId: source.assignmentId,
        assignmentTitle: source.title,
        view: withoutListenLimit(toQuestionView(question)),
        revision: row.revision,
        correctStreak: row.correct_streak,
      });
    }
  }
  return cards;
}

// A session takes up to MAX_SESSION_CARDS; asking for one more tells whether more are waiting.
export async function listDueCards(
  userId: string,
  now: Date,
  limit = MAX_SESSION_CARDS,
): Promise<ReviewCard[]> {
  const cards: ReviewCard[] = [];
  for (let page = 0; page < MAX_DUE_PAGES && cards.length < limit; page += 1) {
    const rows = await selectRows(
      createServiceClient()
        .from("srs_cards")
        .select(CARD_COLUMNS)
        .eq("user_id", userId)
        .in("item_type", ["vocab", "kanji", "mistake"])
        .is("resolved_at", null)
        .lte("due", now.toISOString())
        // Cards due at the same moment keep one order, so pages neither repeat nor skip rows.
        .order("due")
        .order("item_type")
        .order("source_id")
        .order("item_id")
        .range(page * DUE_PAGE_SIZE, (page + 1) * DUE_PAGE_SIZE - 1),
      cardRowSchema,
    );
    cards.push(...(await toReviewCards(userId, rows, now)));
    if (rows.length < DUE_PAGE_SIZE) {
      break;
    }
  }
  return cards.slice(0, limit);
}

async function loadCard(userId: string, itemType: string, sourceId: string, itemId: string) {
  return selectOptional(
    createServiceClient()
      .from("srs_cards")
      .select(CARD_COLUMNS)
      .eq("user_id", userId)
      .eq("item_type", itemType)
      .eq("source_id", sourceId)
      .eq("item_id", itemId)
      .maybeSingle(),
    cardRowSchema,
  );
}

const reviewResultSchema = z
  .array(
    z.object({
      status: z.enum(["recorded", "duplicate", "conflict", "not_found"]),
      revision: z.number().int().nullable(),
    }),
  )
  .length(1)
  .transform((rows) => rows[0]);

interface ReviewWrite {
  userId: string;
  itemType: "vocab" | "kanji" | "mistake";
  sourceId: string;
  itemId: string;
  requestId: string;
  expectedRevision: number | null;
  rating: ReviewRating;
  isCorrect: boolean | null;
  state: ReturnType<typeof createSchedulerState>;
  correctStreak: number;
  isResolved: boolean;
}

async function writeReview(write: ReviewWrite) {
  const result = await callRpc(
    "record_review",
    {
      p_user_id: write.userId,
      p_item_type: write.itemType,
      p_source_id: write.sourceId,
      p_item_id: write.itemId,
      p_request_id: write.requestId,
      p_expected_revision: write.expectedRevision,
      p_rating: write.rating,
      p_is_correct: write.isCorrect,
      p_state: write.state,
      p_due: write.state.due,
      p_correct_streak: write.correctStreak,
      p_resolved: write.isResolved,
      p_scheduler_version: SCHEDULER_VERSION,
    },
    reviewResultSchema,
  );
  if (result.status === "conflict" || result.status === "not_found") {
    throw new ServiceError(result.status);
  }
  return result;
}

// Retries reuse their request ID; recognizing them first keeps a lost response from
// turning into a conflict or a second scheduling step.
async function findRecordedReview(userId: string, requestId: string) {
  return selectOptional(
    createServiceClient()
      .from("review_events")
      .select("is_correct")
      .eq("user_id", userId)
      .eq("request_id", requestId)
      .maybeSingle(),
    z.object({ is_correct: z.boolean().nullable() }),
  );
}

function currentState(card: CardRow | null, now: Date) {
  return card
    ? parseSchedulerState(card.scheduler_version, card.scheduler_state)
    : createSchedulerState(now);
}

export interface VocabReviewInput {
  lessonId: string;
  vocabId: string;
  rating: ReviewRating;
  requestId: string;
  revision: number | null;
  // The version the flashcard showed; review sessions leave it out and use the class version.
  versionId?: string;
}

export async function recordVocabReview(userId: string, input: VocabReviewInput, now: Date) {
  const version = await loadVocabVersion(userId, input.lessonId, input.versionId, now);
  if (!version || !toStudyWords(version).some((item) => item.id === input.vocabId)) {
    throw new ServiceError("not_found");
  }
  const card = await loadCard(userId, "vocab", input.lessonId, input.vocabId);
  if (card && (await findRecordedReview(userId, input.requestId))) {
    return { revision: card.revision, due: card.due };
  }
  if ((card?.revision ?? null) !== input.revision) {
    throw new ServiceError("conflict");
  }
  const state = scheduleReview(currentState(card, now), input.rating, now);
  const result = await writeReview({
    userId,
    itemType: "vocab",
    sourceId: input.lessonId,
    itemId: input.vocabId,
    requestId: input.requestId,
    expectedRevision: input.revision,
    rating: input.rating,
    isCorrect: null,
    state,
    correctStreak: 0,
    isResolved: false,
  });
  return { revision: result.revision, due: state.due };
}

export interface KanjiReviewInput {
  level: KanjiLevel;
  kanji: string;
  rating: ReviewRating;
  requestId: string;
  revision: number | null;
}

/** A rating of a kanji flashcard: the first one starts the card's schedule, as for words. */
export async function recordKanjiReview(userId: string, input: KanjiReviewInput, now: Date) {
  if (!findKanjiWord(input.level, input.kanji)) {
    throw new ServiceError("not_found");
  }
  const sourceId = kanjiDeckSource(input.level);
  const card = await loadCard(userId, "kanji", sourceId, input.kanji);
  if (card && (await findRecordedReview(userId, input.requestId))) {
    return { revision: card.revision, due: card.due };
  }
  if ((card?.revision ?? null) !== input.revision) {
    throw new ServiceError("conflict");
  }
  const state = scheduleReview(currentState(card, now), input.rating, now);
  const result = await writeReview({
    userId,
    itemType: "kanji",
    sourceId,
    itemId: input.kanji,
    requestId: input.requestId,
    expectedRevision: input.revision,
    rating: input.rating,
    isCorrect: null,
    state,
    correctStreak: 0,
    isResolved: false,
  });
  return { revision: result.revision, due: state.due };
}

export interface MistakeReviewInput {
  assignmentId: string;
  questionId: string;
  answer: unknown;
  requestId: string;
  revision: number;
}

export async function recordMistakeReview(userId: string, input: MistakeReviewInput, now: Date) {
  const card = await loadCard(userId, "mistake", input.assignmentId, input.questionId);
  if (!card) {
    throw new ServiceError("not_found");
  }
  const sources = await loadMistakeSources([input], now);
  const question = sources
    .get(input.assignmentId)
    ?.questions.find((item) => item.id === input.questionId);
  if (!question) {
    throw new ServiceError("not_found");
  }
  // A listening question shows what was said once answered, as on the attempt and results pages.
  const feedback = {
    correctText: describeCorrectAnswer(question),
    explain: question.explain,
    transcript: isListeningQuestion(question) ? question.transcript : null,
  };
  // The learner may change the answer after a lost response; the stored result is the one that
  // counted, so a retry reports it instead of grading the new answer.
  const recorded = await findRecordedReview(userId, input.requestId);
  if (recorded) {
    return {
      ...feedback,
      isCorrect: recorded.is_correct === true,
      correctStreak: card.correct_streak,
      isResolved: card.resolved_at !== null,
    };
  }
  let raw;
  try {
    raw = parseRawAnswer(question, input.answer);
  } catch {
    throw new ServiceError("invalid_answer");
  }
  const { isCorrect } = gradeQuestion(question, raw);
  const outcome = { ...feedback, isCorrect };
  if (card.revision !== input.revision) {
    throw new ServiceError("conflict");
  }
  if (card.resolved_at || Date.parse(card.due) > now.getTime()) {
    throw new ServiceError("not_due");
  }
  const progress = updateMistakeProgress(card.correct_streak, isCorrect);
  const state = scheduleReview(currentState(card, now), ratingForMistake(isCorrect), now);
  await writeReview({
    userId,
    itemType: "mistake",
    sourceId: input.assignmentId,
    itemId: input.questionId,
    requestId: input.requestId,
    expectedRevision: input.revision,
    rating: ratingForMistake(isCorrect),
    isCorrect,
    state,
    correctStreak: progress.correctStreak,
    isResolved: progress.isResolved,
  });
  return { ...outcome, correctStreak: progress.correctStreak, isResolved: progress.isResolved };
}

export interface MistakeEntry {
  assignmentId: string;
  assignmentTitle: string;
  view: QuestionView;
  correctText: string;
  explain: string;
  // What a listening question says, so the mistake still makes sense without its audio.
  transcript: string | null;
  lastAnswerText: string;
  // Why that answer was wrong when only a particle's spelling differs (わ typed for は).
  lastAnswerHint: string | null;
  correctStreak: number;
  resolvedAt: string | null;
  due: string;
}

export interface MistakeBook {
  entries: MistakeEntry[];
  hidden: { assignmentTitle: string; count: number; feedbackAt: string | null }[];
}

export async function listMistakes(userId: string, now: Date): Promise<MistakeBook> {
  const service = createServiceClient();
  const cards = await selectRows(
    service
      .from("srs_cards")
      .select(CARD_COLUMNS)
      .eq("user_id", userId)
      .eq("item_type", "mistake")
      .order("updated_at", { ascending: false })
      .limit(500),
    cardRowSchema,
  );
  const sources = await loadMistakeSources(cards.map(toMistakeKey), now);
  const visibleIds = [...sources.values()]
    .filter((source) => source.isVisible)
    .map((source) => source.assignmentId);
  // Newest attempt first, also across the chunks of a long assignment list.
  const submissions = (
    await selectRowsIn(
      visibleIds,
      (chunk) =>
        service
          .from("submissions")
          .select("id, assignment_id, attempt_no")
          .eq("user_id", userId)
          .eq("status", "submitted")
          .in("assignment_id", chunk),
      z.object({ id: z.uuid(), assignment_id: z.uuid(), attempt_no: z.number().int() }),
    )
  ).sort((first, second) => second.attempt_no - first.attempt_no);
  const answers = await selectEveryPageIn(
    submissions.map((submission) => submission.id),
    (chunk, from, to) =>
      service
        .from("answers")
        .select("submission_id, question_id, raw, is_correct")
        .in("submission_id", chunk)
        .eq("is_correct", false)
        .order("submission_id")
        .order("question_id")
        .range(from, to),
    z.object({
      submission_id: z.uuid(),
      question_id: z.string(),
      raw: z.unknown(),
      is_correct: z.boolean(),
    }),
  );
  const entries: MistakeEntry[] = [];
  const hidden = new Map<string, MistakeBook["hidden"][number]>();
  for (const card of cards) {
    const source = sources.get(card.source_id);
    if (!source) {
      continue;
    }
    if (!source.isVisible) {
      const current = hidden.get(source.assignmentId);
      hidden.set(source.assignmentId, {
        assignmentTitle: source.title,
        count: (current?.count ?? 0) + 1,
        feedbackAt: source.feedbackAt,
      });
      continue;
    }
    const question = source.questions.find((item) => item.id === card.item_id);
    if (!question) {
      continue;
    }
    // Latest wrong answer: submissions are ordered from the newest attempt.
    const lastWrong = submissions
      .filter((submission) => submission.assignment_id === source.assignmentId)
      .map((submission) =>
        answers.find(
          (answer) => answer.submission_id === submission.id && answer.question_id === question.id,
        ),
      )
      .find((answer) => answer !== undefined);
    const lastRaw = toStoredRawAnswer(lastWrong?.raw);
    entries.push({
      assignmentId: source.assignmentId,
      assignmentTitle: source.title,
      view: toQuestionView(question),
      correctText: describeCorrectAnswer(question),
      explain: question.explain,
      transcript: isListeningQuestion(question) ? question.transcript : null,
      lastAnswerText: describeRawAnswer(question, lastRaw),
      lastAnswerHint: describeParticleSlip(question, lastRaw ?? undefined),
      correctStreak: card.correct_streak,
      resolvedAt: card.resolved_at,
      due: card.due,
    });
  }
  return { entries, hidden: [...hidden.values()] };
}

export interface VocabDeckCard {
  vocab: VocabItem;
  revision: number | null;
  due: string | null;
}

export async function getVocabularyDeck(
  userId: string | null,
  lessonId: string,
  versionId?: string,
  now: Date = new Date(),
) {
  const version = await loadVocabVersion(userId, lessonId, versionId, now);
  if (!version) {
    return null;
  }
  const cards = userId
    ? await selectRows(
        createServiceClient()
          .from("srs_cards")
          .select(CARD_COLUMNS)
          .eq("user_id", userId)
          .eq("item_type", "vocab")
          .eq("source_id", lessonId),
        cardRowSchema,
      )
    : [];
  return {
    lessonId,
    versionId: version.id,
    title: version.title,
    titleJa: isTeachingVersion(version) ? null : version.titleJa,
    languageLabel: isTeachingVersion(version)
      ? LANGUAGE_LABELS[version.content.context.languageTag]
      : null,
    isSample: version.isSample,
    cards: toStudyWords(version).map((vocab): VocabDeckCard => {
      const card = cards.find((item) => item.item_id === vocab.id);
      return { vocab, revision: card?.revision ?? null, due: card?.due ?? null };
    }),
  };
}

/**
 * A level's kanji as a flashcard deck, all of them or one group's, with the learner's schedule of
 * each card; a guest gets the cards without a schedule.
 */
export async function getKanjiDeck(userId: string | null, level: KanjiLevel, groupId?: string) {
  const data = KANJI_LEVEL_DATA[level];
  const group = data.groups.find((item) => item.id === groupId);
  const items = group ? data.items.filter((item) => item.group === group.id) : data.items;
  const cards = userId
    ? await selectRows(
        createServiceClient()
          .from("srs_cards")
          .select(CARD_COLUMNS)
          .eq("user_id", userId)
          .eq("item_type", "kanji")
          .eq("source_id", kanjiDeckSource(level)),
        cardRowSchema,
      )
    : [];
  return {
    level,
    group: group ?? null,
    cards: items.map((item): VocabDeckCard => {
      const card = cards.find((row) => row.item_id === item.kanji);
      return {
        vocab: toKanjiStudyWord(item),
        revision: card?.revision ?? null,
        due: card?.due ?? null,
      };
    }),
  };
}

const masteryRowSchema = z.object({
  item_id: z.string(),
  scheduler_version: z.string(),
  scheduler_state: z.unknown(),
});

/** Each kanji of a level the learner has in review, with how well they know it now. */
export async function getKanjiMastery(userId: string, level: KanjiLevel) {
  const rows = await selectRows(
    createServiceClient()
      .from("srs_cards")
      .select("item_id, scheduler_version, scheduler_state")
      .eq("user_id", userId)
      .eq("item_type", "kanji")
      .eq("source_id", kanjiDeckSource(level)),
    masteryRowSchema,
  );
  const stages: Record<string, MasteryStage> = {};
  for (const row of rows) {
    stages[row.item_id] = masteryStageOf(
      parseSchedulerState(row.scheduler_version, row.scheduler_state),
    );
  }
  return stages;
}
