import { AUTO_SUBMIT_LEAD_MS } from "@/lib/assignment";
import { selectBalancedDailyQuestions } from "@/lib/daily-practice";
import { JLPT_PARTS, jlptPartOf, jlptSectionQuestionCount, jlptTestParts } from "@/lib/jlpt-parts";
import { formatStudyDay, toStudyDay } from "@/lib/study-days";

import type { DailyQuestionUse } from "@/lib/daily-practice";
import type { JlptScoreSection } from "@/lib/jlpt-parts";

// JLPT mock exams: a one-attempt test drawn from a review bank by the exam's sections, with a
// time limit counted from the start of each attempt. Scores are scaled to the exam's 180 points
// as an estimate only; the official score uses item statistics this app does not have.

// Easiest first; a list of levels reads in this order.
export const JLPT_LEVELS = ["N5", "N4", "N3"] as const;

// The real test plays each listening clip once, so a mock exam does too: no pause, rewind or
// slower speed (see ListeningPlayer's isSinglePass).
export const JLPT_EXAM_MAX_LISTENS = 1;

const JLPT_PART_ORDER = new Map(JLPT_PARTS.map((part, index) => [part.tag, index]));
const LAST_PART = JLPT_PARTS.length;
export type JlptLevel = (typeof JLPT_LEVELS)[number];

export const JLPT_SECTIONS = ["vocabulary", "grammarReading", "listening"] as const;
export type JlptSection = (typeof JLPT_SECTIONS)[number];

export const JLPT_SECTION_LABELS: Record<JlptSection, string> = {
  vocabulary: "Chữ Hán – từ vựng (文字・語彙)",
  grammarReading: "Ngữ pháp – đọc hiểu (文法・読解)",
  listening: "Nghe hiểu (聴解)",
};

interface JlptPreset {
  // The official time of the level since 2020 (all sections together).
  minutes: number;
  // Questions per section of an exam drawn from a bank that does not fill every part of the test;
  // the total stays within the 70-question cap of an assignment.
  quotas: Record<JlptSection, number>;
  // Pass mark out of 180.
  passMark: number;
}

export const JLPT_PRESETS: Record<JlptLevel, JlptPreset> = {
  N5: { minutes: 90, quotas: { vocabulary: 25, grammarReading: 20, listening: 20 }, passMark: 80 },
  N4: { minutes: 115, quotas: { vocabulary: 25, grammarReading: 25, listening: 20 }, passMark: 90 },
  N3: { minutes: 140, quotas: { vocabulary: 25, grammarReading: 25, listening: 20 }, passMark: 95 },
};

export interface JlptScoreRule {
  key: JlptScoreSection;
  // The bank sections it adds up: N5/N4 report reading within language knowledge.
  covers: readonly JlptScoreSection[];
  label: string;
  // A word for a table cell beside the score ("Nghe 40/60").
  shortLabel: string;
  // The section in a sentence, after "dưới điểm sàn" reasons ("nghe hiểu dưới điểm sàn").
  phrase: string;
  max: number;
  min: number;
}

const LISTENING_RULE: JlptScoreRule = {
  key: "listening",
  covers: ["listening"],
  label: "Nghe hiểu",
  shortLabel: "Nghe",
  phrase: "nghe hiểu",
  max: 60,
  min: 19,
};

// The scored sections of the JLPT result. N5 and N4 report two: language knowledge with reading
// (0–120, at least 38) and listening (0–60, at least 19). N3 reports three of 0–60, each at
// least 19: language knowledge (vocabulary and grammar), reading and listening.
const TWO_SECTION_RULES: readonly JlptScoreRule[] = [
  {
    key: "language",
    covers: ["language", "reading"],
    label: "Ngôn ngữ – đọc hiểu",
    shortLabel: "Ngôn ngữ – đọc",
    phrase: "ngôn ngữ và đọc hiểu",
    max: 120,
    min: 38,
  },
  LISTENING_RULE,
];

export const JLPT_SCORE_RULES: Record<JlptLevel, readonly JlptScoreRule[]> = {
  N5: TWO_SECTION_RULES,
  N4: TWO_SECTION_RULES,
  N3: [
    {
      key: "language",
      covers: ["language"],
      label: "Kiến thức ngôn ngữ (chữ, từ, ngữ pháp)",
      shortLabel: "Ngôn ngữ",
      phrase: "kiến thức ngôn ngữ",
      max: 60,
      min: 19,
    },
    {
      key: "reading",
      covers: ["reading"],
      label: "Đọc hiểu",
      shortLabel: "Đọc",
      phrase: "đọc hiểu",
      max: 60,
      min: 19,
    },
    LISTENING_RULE,
  ],
};

export const MIN_EXAM_MINUTES = 5;
export const MAX_EXAM_MINUTES = 240;
// The server accepts saves and the hand-in for one more minute after the time limit (migration
// 20261109032029); the page hands in at the limit itself.
export const EXAM_CLOSE_GRACE_MS = 60 * 1000;

const VOCABULARY_TAGS = new Set([
  "文字・語彙",
  "文字",
  "語彙",
  "kanji",
  "vocabulary",
  "writing",
  "paraphrase",
]);
const GRAMMAR_TAGS = new Set(["文法", "grammar", "forms", "particles", "sentence-order"]);
const READING_TAGS = new Set(["読解", "reading"]);

export interface JlptQuestionShape {
  type: string;
  tags: readonly string[];
  passage?: string | null;
}

/**
 * The scored section of a question: its part's, else reading for a question on a passage or with
 * a reading tag, else language knowledge for the other written questions of an exam.
 */
export function jlptScoreSectionOf(question: JlptQuestionShape): JlptScoreSection | null {
  const section = jlptSectionOf(question);
  if (!section) {
    return null;
  }
  const part = jlptPartOf(question);
  if (part) {
    return part.scoring;
  }
  if (section === "listening") {
    return "listening";
  }
  const tags = question.tags.map((tag) => tag.trim().toLowerCase());
  return question.passage || tags.some((tag) => READING_TAGS.has(tag)) ? "reading" : "language";
}

/**
 * The exam section of a bank question, from its type and tags: listening for listening
 * questions, reading for questions on a passage, then the bank's vocabulary and grammar tags.
 * Dictation is not part of the JLPT, and a question without a known tag stays out of an exam.
 */
export function jlptSectionOf(question: JlptQuestionShape): JlptSection | null {
  if (question.type === "listen") {
    return "listening";
  }
  if (question.type === "dictation") {
    return null;
  }
  const part = jlptPartOf(question);
  if (part) {
    return part.section;
  }
  const tags = question.tags.map((tag) => tag.trim().toLowerCase());
  if (question.passage || tags.some((tag) => READING_TAGS.has(tag))) {
    return "grammarReading";
  }
  if (tags.some((tag) => VOCABULARY_TAGS.has(tag))) {
    return "vocabulary";
  }
  if (question.type === "order" || tags.some((tag) => GRAMMAR_TAGS.has(tag))) {
    return "grammarReading";
  }
  return null;
}

function emptySectionCounts(): Record<JlptSection, number> {
  return { vocabulary: 0, grammarReading: 0, listening: 0 };
}

export function countJlptSections(questions: readonly JlptQuestionShape[]) {
  const counts = emptySectionCounts();
  for (const question of questions) {
    const section = jlptSectionOf(question);
    if (section) {
      counts[section] += 1;
    }
  }
  return counts;
}

/** How many questions of each section an exam of the level takes from these counts. */
export function planJlptExam(level: JlptLevel, available: Record<JlptSection, number>) {
  const planned = emptySectionCounts();
  for (const section of JLPT_SECTIONS) {
    planned[section] = Math.min(JLPT_PRESETS[level].quotas[section], available[section]);
  }
  return planned;
}

export interface JlptExamCandidate extends JlptQuestionShape {
  id: string;
}

// The selector keeps a passage's questions next to each other within one kind of question; a
// passage asked with several kinds (choice and fill) is gathered here at its first question.
function keepPassagesTogether(ids: readonly string[], passageOf: ReadonlyMap<string, string>) {
  const ordered: string[] = [];
  const placed = new Set<string>();
  for (const id of ids) {
    if (placed.has(id)) {
      continue;
    }
    const passage = passageOf.get(id);
    const group = passage ? ids.filter((other) => passageOf.get(other) === passage) : [id];
    for (const member of group) {
      placed.add(member);
      ordered.push(member);
    }
  }
  return ordered;
}

const OFFICIAL_TAG = /^official:/;
const LEVEL_TAG = /^jlpt:(n[345])$/;

// Each question of a test reused whole, such as a JLPT official workbook, carries an
// official:… tag (official:jlpt-2018).
export function isOfficialTest(questions: readonly JlptQuestionShape[]) {
  return (
    questions.length > 0 &&
    questions.every((question) =>
      question.tags.some((tag) => OFFICIAL_TAG.test(tag.trim().toLowerCase())),
    )
  );
}

// The level an official test was written for, from its jlpt:n5 / jlpt:n4 / jlpt:n3 tags.
export function officialTestLevel(questions: readonly JlptQuestionShape[]): JlptLevel | null {
  for (const question of questions) {
    for (const tag of question.tags) {
      const level = LEVEL_TAG.exec(tag.trim().toLowerCase());
      if (level) {
        return level[1].toUpperCase() as JlptLevel;
      }
    }
  }
  return null;
}

/**
 * The level most of a bank's questions are tagged with (jlpt:n3…), so a mock exam drawn from an
 * N3 unit opens at N3; null when no question names a level.
 */
export function mainJlptLevel(questions: readonly JlptQuestionShape[]): JlptLevel | null {
  const counts = new Map<JlptLevel, number>();
  for (const question of questions) {
    for (const tag of question.tags) {
      const level = LEVEL_TAG.exec(tag.trim().toLowerCase());
      if (level) {
        const key = level[1].toUpperCase() as JlptLevel;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }
  }
  let best: JlptLevel | null = null;
  for (const level of JLPT_LEVELS) {
    if ((counts.get(level) ?? 0) > (best ? (counts.get(best) ?? 0) : 0)) {
      best = level;
    }
  }
  return best;
}

// The place of a question's part in the real listening test (課題理解 first), or after every
// part for a question written for daily practice.
function listeningPartOf(question: JlptQuestionShape) {
  const part = jlptPartOf(question);
  return part ? (JLPT_PART_ORDER.get(part.tag) ?? LAST_PART) : LAST_PART;
}

/**
 * Picks an exam from a bank: each section takes its quota, preferring questions not used in the
 * class's earlier exams and keeping a passage's questions together, in the exam's section order.
 * Listening takes only questions written in the test's format (tagged jlpt:n5 or jlpt:n4) when
 * the bank has a full section of them, and plays them in the test's part order. An official test
 * is taken whole, in its booklet's order: no quotas and no rotation.
 */
/** The candidates of each part of the level's test; listening counts only clips of that level. */
function groupByTestParts(candidates: readonly JlptExamCandidate[], level: JlptLevel) {
  const formatTag = `jlpt:${level.toLowerCase()}`;
  const parts = jlptTestParts(level);
  const byPart = new Map<string, JlptExamCandidate[]>(parts.map(({ part }) => [part.tag, []]));
  const seen = new Set<string>();
  for (const candidate of candidates) {
    const part = jlptPartOf(candidate);
    const isLevelListening =
      part?.section !== "listening" ||
      candidate.tags.some((tag) => tag.trim().toLowerCase() === formatTag);
    if (part && isLevelListening && !seen.has(candidate.id)) {
      seen.add(candidate.id);
      byPart.get(part.tag)?.push(candidate);
    }
  }
  return { parts, byPart };
}

/**
 * Whether a bank is written in the test's parts with enough questions for every part, so its
 * exam takes the real test's size and order (N4 85 questions, N5 67).
 */
export function fillsJlptTest(candidates: readonly JlptExamCandidate[], level: JlptLevel) {
  const { parts, byPart } = groupByTestParts(candidates, level);
  return parts.every(({ part, count }) => (byPart.get(part.tag)?.length ?? 0) >= count);
}

/** The real test's questions per section (N4 28, 29, 28), for a bank that fills the test. */
export function jlptTestSectionCounts(level: JlptLevel): Record<JlptSection, number> {
  const counts = emptySectionCounts();
  for (const { part, count } of jlptTestParts(level)) {
    counts[part.section] += count;
  }
  return counts;
}

/** An exam of the real test's size and part order, or null when a part is short of questions. */
function composeByParts(
  candidates: readonly JlptExamCandidate[],
  recentUses: readonly DailyQuestionUse[],
  level: JlptLevel,
  seed: string,
  passageOf: ReadonlyMap<string, string>,
) {
  if (!fillsJlptTest(candidates, level)) {
    return null;
  }
  const { parts, byPart } = groupByTestParts(candidates, level);
  const questionIds: string[] = [];
  const counts = emptySectionCounts();
  for (const { part, count } of parts) {
    const picked = selectBalancedDailyQuestions(
      (byPart.get(part.tag) ?? []).map((question) => ({
        id: question.id,
        type: question.type,
        tags: question.tags,
        group: question.passage ?? undefined,
      })),
      recentUses,
      count,
      `${seed}:${part.tag}`,
    );
    questionIds.push(...keepPassagesTogether(picked, passageOf));
    counts[part.section] += picked.length;
  }
  return { questionIds, counts };
}

/**
 * A fixed exam: the named questions in their order, each of which the lesson must still hold, so
 * a bank edited on the server never opens a shorter or different exam than the one printed.
 */
export function fixedJlptExam(
  candidates: readonly JlptExamCandidate[],
  questionIds: readonly string[],
) {
  const byId = new Map(candidates.map((candidate) => [candidate.id, candidate]));
  const counts = emptySectionCounts();
  for (const id of questionIds) {
    const candidate = byId.get(id);
    const section = candidate ? jlptSectionOf(candidate) : null;
    if (!section) {
      return { questionIds: [], counts: emptySectionCounts() };
    }
    counts[section] += 1;
  }
  return { questionIds: [...questionIds], counts };
}

export function composeJlptExam(
  candidates: readonly JlptExamCandidate[],
  recentUses: readonly DailyQuestionUse[],
  level: JlptLevel,
  seed: string,
) {
  if (isOfficialTest(candidates)) {
    const counts = emptySectionCounts();
    const questionIds: string[] = [];
    for (const candidate of candidates) {
      const section = jlptSectionOf(candidate);
      if (section && !questionIds.includes(candidate.id)) {
        questionIds.push(candidate.id);
        counts[section] += 1;
      }
    }
    return { questionIds, counts };
  }
  const passages = new Map<string, string>();
  for (const candidate of candidates) {
    if (candidate.passage) {
      passages.set(candidate.id, candidate.passage);
    }
  }
  const byParts = composeByParts(candidates, recentUses, level, seed, passages);
  if (byParts) {
    return byParts;
  }
  const bySection: Record<JlptSection, JlptExamCandidate[]> = {
    vocabulary: [],
    grammarReading: [],
    listening: [],
  };
  const seen = new Set<string>();
  for (const candidate of candidates) {
    const section = jlptSectionOf(candidate);
    if (section && !seen.has(candidate.id)) {
      seen.add(candidate.id);
      bySection[section].push(candidate);
    }
  }
  const formatTag = `jlpt:${level.toLowerCase()}`;
  const testFormat = bySection.listening.filter((question) =>
    question.tags.some((tag) => tag.trim().toLowerCase() === formatTag),
  );
  if (testFormat.length >= JLPT_PRESETS[level].quotas.listening) {
    bySection.listening = testFormat;
  }
  const planned = planJlptExam(level, {
    vocabulary: bySection.vocabulary.length,
    grammarReading: bySection.grammarReading.length,
    listening: bySection.listening.length,
  });
  const questionIds: string[] = [];
  const counts = emptySectionCounts();
  for (const section of JLPT_SECTIONS) {
    const picked = selectBalancedDailyQuestions(
      bySection[section].map((question) => ({
        id: question.id,
        type: question.type,
        tags: question.tags,
        group: question.passage ?? undefined,
      })),
      recentUses,
      planned[section],
      `${seed}:${section}`,
    );
    if (section === "listening") {
      const partOf = new Map(
        bySection.listening.map((question) => [question.id, listeningPartOf(question)]),
      );
      // A stable sort keeps the selector's order within a part.
      picked.sort((a, b) => (partOf.get(a) ?? LAST_PART) - (partOf.get(b) ?? LAST_PART));
    }
    questionIds.push(...keepPassagesTogether(picked, passages));
    counts[section] = picked.length;
  }
  return { questionIds, counts };
}

export interface JlptScoredItem {
  section: JlptSection | null;
  // The scored section; without it a written question counts as language knowledge, which is
  // enough for N5/N4 but not for N3, whose reading is scored apart.
  scoring?: JlptScoreSection | null;
  isCorrect: boolean;
  pointsEarned: number;
  points: number;
}

export interface JlptSectionScore {
  section: JlptSection;
  correct: number;
  total: number;
  earned: number;
  max: number;
}

export function scoreJlptSections(items: readonly JlptScoredItem[]): JlptSectionScore[] {
  return JLPT_SECTIONS.map((section) => {
    const inSection = items.filter((item) => item.section === section);
    return {
      section,
      correct: inSection.filter((item) => item.isCorrect).length,
      total: inSection.length,
      earned: inSection.reduce((sum, item) => sum + item.pointsEarned, 0),
      max: inSection.reduce((sum, item) => sum + item.points, 0),
    };
  }).filter((score) => score.total > 0);
}

export interface JlptScoreLine {
  rule: JlptScoreRule;
  score: number;
  isMet: boolean;
}

export interface JlptEstimate {
  // One line per scored section of the level, in the score report's order.
  lines: JlptScoreLine[];
  total: number;
  passMark: number;
  isPassing: boolean;
}

function scoringOf(item: JlptScoredItem): JlptScoreSection | null {
  if (item.scoring !== undefined) {
    return item.scoring;
  }
  if (!item.section) {
    return null;
  }
  return item.section === "listening" ? "listening" : "language";
}

/**
 * The level's scored sections scaled from the share of points earned in each. An exam missing a
 * scored section (a bank with no audio, an N3 set without reading) has nothing to estimate from.
 */
export function estimateJlptScore(
  level: JlptLevel,
  items: readonly JlptScoredItem[],
): JlptEstimate | null {
  const lines: JlptScoreLine[] = [];
  for (const rule of JLPT_SCORE_RULES[level]) {
    const inRule = items.filter((item) => {
      const scoring = scoringOf(item);
      return scoring !== null && rule.covers.includes(scoring);
    });
    const max = inRule.reduce((total, item) => total + item.points, 0);
    if (!max) {
      return null;
    }
    const earned = inRule.reduce((total, item) => total + item.pointsEarned, 0);
    const score = Math.round((rule.max * earned) / max);
    lines.push({ rule, score, isMet: score >= rule.min });
  }
  const total = lines.reduce((sum, line) => sum + line.score, 0);
  const passMark = JLPT_PRESETS[level].passMark;
  return {
    lines,
    total,
    passMark,
    isPassing: total >= passMark && lines.every((line) => line.isMet),
  };
}

/** How far an estimate is from passing, in points of the total and of each section below its floor. */
export function describeJlptShortfall({ lines, total, passMark }: JlptEstimate) {
  const missing = lines
    .filter((line) => !line.isMet)
    .map(({ rule, score }) => `${rule.min - score} điểm ${rule.label.toLocaleLowerCase("vi")}`);
  if (total < passMark) {
    missing.unshift(`${passMark - total} điểm tổng`);
  }
  const last = missing.pop();
  if (last === undefined) {
    return null;
  }
  return `Cần thêm ${missing.length > 0 ? `${missing.join(", ")} và ` : ""}${last} là đỗ.`;
}

/** When the page hands an attempt in: at the time limit, or before a deadline that comes first. */
export function examHandInAt(
  startedAt: string,
  timeLimitMinutes: number,
  dueAt: string | null,
  allowLate: boolean,
) {
  const limitEnd = Date.parse(startedAt) + timeLimitMinutes * 60 * 1000;
  // A deadline that refuses late work is met a minute early, as in other assignments.
  const dueEnd = dueAt && !allowLate ? Date.parse(dueAt) - AUTO_SUBMIT_LEAD_MS : Infinity;
  return new Date(Math.min(limitEnd, dueEnd)).toISOString();
}

/** True once the server no longer accepts the attempt's answers (the limit plus a minute). */
export function isExamTimeUp(startedAt: string, timeLimitMinutes: number, now: Date) {
  return now.getTime() > Date.parse(startedAt) + timeLimitMinutes * 60 * 1000 + EXAM_CLOSE_GRACE_MS;
}

/**
 * The time an exam's clock shows: it stands still at the moment of a pause. The time limit, the
 * section windows and the minute's grace are all judged at this time, not the wall clock's.
 */
export function examClockNow(pausedAt: string | null, now: Date) {
  return pausedAt ? new Date(pausedAt) : now;
}

/** Handed in by Reng when the time ran out, at the end of the limit. */
export function isHandedInAtTimeLimit(
  submittedAt: string | null,
  startedAt: string,
  timeLimitMinutes: number,
) {
  return (
    submittedAt !== null &&
    Date.parse(submittedAt) === Date.parse(startedAt) + timeLimitMinutes * 60 * 1000
  );
}

// The real test's minutes for each section since 2020: N5 90, N4 115 and N3 140 in all.
export const JLPT_SECTION_MINUTES: Record<JlptLevel, Record<JlptSection, number>> = {
  N5: { vocabulary: 20, grammarReading: 40, listening: 30 },
  N4: { vocabulary: 25, grammarReading: 55, listening: 35 },
  N3: { vocabulary: 30, grammarReading: 70, listening: 40 },
};

// Before the test of December 2020 (jlpt.jp, "Changes in test time and approximate number of test
// items for N4 and N5"): more questions and more time, N5 105 and N4 125 minutes in all. The
// official workbooks of 2012 and 2018 and older practice books are written this way.
// N3 kept its sizes and minutes, so it has no older test.
const JLPT_SECTION_MINUTES_BEFORE_2020: Partial<Record<JlptLevel, Record<JlptSection, number>>> = {
  N5: { vocabulary: 25, grammarReading: 50, listening: 30 },
  N4: { vocabulary: 30, grammarReading: 60, listening: 35 },
};

// A section of the older test: N4 had 35 vocabulary and 35 grammar and reading questions against
// 28 and 29 now, N5 about 35 and 32 against 21 and 22. Past the midpoint a test is the older one;
// an exam composed from a bank (25 vocabulary at most) stays below it.
const QUESTIONS_BEFORE_2020: Partial<
  Record<JlptLevel, Record<"vocabulary" | "grammarReading", number>>
> = {
  N5: { vocabulary: 35, grammarReading: 32 },
  N4: { vocabulary: 35, grammarReading: 35 },
};

/** Whether a test's section sizes are those of the JLPT before December 2020. */
export function isJlptTestBefore2020(level: JlptLevel, sections: Record<JlptSection, number>) {
  const older = QUESTIONS_BEFORE_2020[level];
  return (
    older !== undefined &&
    (["vocabulary", "grammarReading"] as const).some(
      (section) =>
        sections[section] * 2 > older[section] + jlptSectionQuestionCount(level, section),
    )
  );
}

/**
 * How a mock exam falls short of one real test, or null when it is one: the sizes of the test
 * since 2020, or of the older test with its full listening. An exam composed from a bank short of
 * a part (25/20/20 at N5) or a test missing questions gets a note that its /180 is only a guide.
 */
export function describeJlptStructureGap(level: JlptLevel, sections: Record<JlptSection, number>) {
  const real = jlptTestSectionCounts(level);
  const isCurrent = JLPT_SECTIONS.every((section) => sections[section] === real[section]);
  const older = QUESTIONS_BEFORE_2020[level];
  // An older test is whole only with both written sections at their older size and full listening.
  const isOlder =
    older !== undefined &&
    (["vocabulary", "grammarReading"] as const).every(
      (section) =>
        sections[section] * 2 > older[section] + jlptSectionQuestionCount(level, section),
    ) &&
    sections.listening === real.listening;
  if (isCurrent || isOlder) {
    return null;
  }
  const count = (counts: Record<JlptSection, number>) =>
    JLPT_SECTIONS.reduce((total, section) => total + counts[section], 0);
  return `${count(sections)} câu, đề ${level} thật có ${count(real)} câu`;
}

/** Questions per section of an exam, from each question's section in order. */
export function countSectionsOf(sections: readonly (JlptSection | null)[]) {
  const counts = emptySectionCounts();
  for (const section of sections) {
    if (section) {
      counts[section] += 1;
    }
  }
  return counts;
}

/** The official minutes per section for a test of these section sizes. */
export function jlptSectionMinutes(level: JlptLevel, sections: Record<JlptSection, number>) {
  const older = JLPT_SECTION_MINUTES_BEFORE_2020[level];
  return older && isJlptTestBefore2020(level, sections) ? older : JLPT_SECTION_MINUTES[level];
}

/**
 * The official minutes of the sections a test has: a whole test without listening (a book's
 * written part) takes only its sections' minutes (90 at N4 for a book written like the test before
 * 2020), not the full test's. A test with no section at all keeps the level's full time.
 */
export function jlptExamMinutes(level: JlptLevel, sections: Record<JlptSection, number>) {
  const official = jlptSectionMinutes(level, sections);
  const minutes = JLPT_SECTIONS.filter((section) => sections[section] > 0).reduce(
    (total, section) => total + official[section],
    0,
  );
  return minutes || JLPT_PRESETS[level].minutes;
}

export const JLPT_SECTION_SHORT_LABELS: Record<JlptSection, string> = {
  vocabulary: "Chữ Hán – từ vựng",
  grammarReading: "Ngữ pháp – đọc hiểu",
  listening: "Nghe hiểu",
};

export interface ExamPacingStep {
  section: JlptSection;
  /** Question numbers as the learner sees them, from 1. */
  firstPosition: number;
  lastPosition: number;
  minutes: number;
  /** When the section's share of the time runs out. */
  endsAt: string;
}

/**
 * The real test's sections in order, each with the official share of the attempt's time limit.
 * A mock exam with two or more such sections is taken section by section, each closing when its
 * minutes run out (lib/exam-sections.ts); an exam whose questions do not come one section after
 * another gets none and keeps its single limit.
 */
// The sections of a set in order, each as one run of questions; null when they interleave or a
// set has a single section, since then there is no test order to pace.
function sectionRuns(sections: readonly (JlptSection | null)[]) {
  const runs: { section: JlptSection; firstPosition: number; lastPosition: number }[] = [];
  sections.forEach((section, index) => {
    const last = runs.at(-1);
    if (last && (section === null || section === last.section)) {
      last.lastPosition = index + 1;
    } else if (section) {
      runs.push({ section, firstPosition: index + 1, lastPosition: index + 1 });
    }
  });
  if (runs.length < 2 || new Set(runs.map((run) => run.section)).size !== runs.length) {
    return null;
  }
  return runs;
}

function countSectionRuns(
  runs: readonly { section: JlptSection; firstPosition: number; lastPosition: number }[],
) {
  const counts = emptySectionCounts();
  for (const run of runs) {
    counts[run.section] += run.lastPosition - run.firstPosition + 1;
  }
  return counts;
}

export function planExamPacing(
  level: JlptLevel,
  timeLimitMinutes: number,
  sections: readonly (JlptSection | null)[],
  startedAt: string,
): ExamPacingStep[] {
  const runs = sectionRuns(sections);
  if (!runs) {
    return [];
  }
  const official = jlptSectionMinutes(level, countSectionRuns(runs));
  const total = runs.reduce((sum, run) => sum + official[run.section], 0);
  // A limit shorter than the official time still leaves listening its full minutes: its recording
  // runs at a fixed length (the run plays every clip), while reading can be hurried. An older
  // workbook test opened at 115 minutes runs 27/53/35, not 28/55/32. Only a limit too short for
  // that shrinks every section alike.
  const listening = runs.find((run) => run.section === "listening");
  const others = runs.filter((run) => run !== listening);
  const keepsListening =
    listening !== undefined &&
    timeLimitMinutes < total &&
    timeLimitMinutes - official.listening >= others.length * MIN_EXAM_MINUTES;
  const minutesOf = new Map<ExamSectionRun, number>();
  if (keepsListening) {
    minutesOf.set(listening, official.listening);
    splitMinutes(others, official, timeLimitMinutes - official.listening, minutesOf);
  } else {
    splitMinutes(runs, official, timeLimitMinutes, minutesOf);
  }
  let used = 0;
  return runs.map((run) => {
    const minutes = minutesOf.get(run) ?? 0;
    used += minutes;
    const endsAt = new Date(Date.parse(startedAt) + used * 60 * 1000).toISOString();
    return { ...run, minutes, endsAt };
  });
}

type ExamSectionRun = NonNullable<ReturnType<typeof sectionRuns>>[number];

// The minutes in proportion to the official ones; the last run takes what rounding left.
function splitMinutes(
  runs: readonly ExamSectionRun[],
  official: Record<JlptSection, number>,
  minutes: number,
  into: Map<ExamSectionRun, number>,
) {
  const total = runs.reduce((sum, run) => sum + official[run.section], 0);
  let used = 0;
  runs.forEach((run, index) => {
    const share =
      index === runs.length - 1
        ? minutes - used
        : Math.round((minutes * official[run.section]) / total);
    used += share;
    into.set(run, share);
  });
}

/**
 * The real test's pace for a practice set in test order (a JLPT-format daily set): each section
 * gets the official minutes in proportion to its questions here against one real test, so 10 of
 * the 28 N4 listening questions get 13 of its 35 minutes. Empty when the set is not in test order.
 */
export function planStudyPacing(
  level: JlptLevel,
  sections: readonly (JlptSection | null)[],
  startedAt: string,
): ExamPacingStep[] {
  const runs = sectionRuns(sections);
  if (!runs) {
    return [];
  }
  let used = 0;
  return runs.map((run) => {
    const count = run.lastPosition - run.firstPosition + 1;
    const share = count / jlptSectionQuestionCount(level, run.section);
    const minutes = Math.max(
      1,
      Math.round(JLPT_SECTION_MINUTES[level][run.section] * Math.min(1, share)),
    );
    used += minutes;
    const endsAt = new Date(Date.parse(startedAt) + used * 60 * 1000).toISOString();
    return { ...run, minutes, endsAt };
  });
}

/** The step the clock is in: the first whose share has not run out, else the last one. */
export function currentPacingStep(steps: readonly ExamPacingStep[], now: number) {
  return steps.find((step) => Date.parse(step.endsAt) > now) ?? steps.at(-1) ?? null;
}

// Longer than this the learner left and came back, so the time says nothing about their pace.
const ONE_SITTING_MS = 6 * 60 * 60 * 1000;

/** "52 phút", "1 giờ 5 phút": how long a submitted attempt took, or null past one sitting. */
export function describeAttemptTime(startedAt: string, submittedAt: string | null) {
  if (!submittedAt) {
    return null;
  }
  const milliseconds = Date.parse(submittedAt) - Date.parse(startedAt);
  if (!(milliseconds >= 0) || milliseconds > ONE_SITTING_MS) {
    return null;
  }
  const minutes = Math.max(1, Math.round(milliseconds / 60_000));
  const hours = Math.floor(minutes / 60);
  return hours ? `${hours} giờ ${minutes % 60} phút` : `${minutes} phút`;
}

export function formatExamClock(milliseconds: number) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}`
    : `${minutes}:${seconds}`;
}

export function examTitle(level: JlptLevel, now: Date) {
  return `Thi thử JLPT ${level} — ${formatStudyDay(toStudyDay(now)).slice(0, 5)}`;
}
