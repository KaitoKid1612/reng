import { z } from "zod";

import { INPUT_MODES, MAX_RECORDED_LISTENS } from "@/lib/assignment";
import { createUniqueId } from "@/lib/item-ids";
import {
  containsKanji,
  hasBrokenFurigana,
  listFuriganaMarks,
  toPlainJapanese,
} from "@/lib/japanese-text";
import { GRADING_PROFILES } from "@/lib/language-profile";
import {
  describeMatchProblem,
  filledMatchRows,
  toMatchColumns,
  toMatchQuestion,
} from "@/lib/match-pairs";
import {
  lessonContentSchema,
  MAX_DIALOGUE_LINES,
  MAX_TABLE_COLUMNS,
  MAX_TABLE_ROWS,
  questionSchema,
} from "@/lib/lesson-schema";
import {
  describeOrderPiecesProblem,
  describePassageProblem,
  MAX_PASSAGE_LENGTH,
  toOrderPieces,
} from "@/lib/order-pieces";

import type { LessonContent } from "@/lib/lesson-schema";

// Raised on 01/12/2026 (user's choice) from 500 questions and 512 KB, when 60 reading questions
// took Việt's N4 daily bank to 539 questions and 611 KB: reading passages repeat on every question
// of their group. The editor saves through a server action capped at 1 MB, so this stays below it.
const MAX_DRAFT_BYTES = 768 * 1024;
const MAX_VOCAB_ITEMS = 300;
// Review banks hold several hundred questions; MAX_DRAFT_BYTES still bounds their size.
export const MAX_QUESTIONS = 600;

const identifier = z
  .string()
  .regex(/^[a-z0-9][a-z0-9-]*$/)
  .max(64);
const reference = z.string().max(64);
const audio = z
  .string()
  .regex(/^[a-f0-9]{32}$/)
  .nullable()
  .default(null);
const draftText = (max: number) => z.string().max(max);
const teacherNotes = z.string().max(2000).optional();

// Drafts may be unfinished: empty text and unset references are allowed until publishing.
const draftVocabSchema = z
  .object({
    id: identifier,
    jp: draftText(100),
    kanji: draftText(100).optional(),
    romaji: draftText(100),
    vi: draftText(200),
    audio,
    note: draftText(500).optional(),
    image: draftText(500).optional(),
  })
  .strict();

const draftExampleSchema = z.object({ jp: draftText(300), vi: draftText(300), audio }).strict();

const draftGrammarSchema = z
  .object({
    id: identifier,
    pattern: draftText(200),
    vi: draftText(300),
    explain: draftText(2000),
    viMistake: draftText(1000).optional(),
    examples: z.array(draftExampleSchema).max(20),
  })
  .strict();

const draftSlideSchema = z.discriminatedUnion("type", [
  z
    .object({
      id: identifier,
      teacherNotes,
      type: z.literal("title"),
      jp: draftText(200),
      vi: draftText(200),
      image: draftText(500).optional(),
    })
    .strict(),
  z
    .object({
      id: identifier,
      teacherNotes,
      type: z.literal("vocab"),
      refs: z.array(identifier).max(8),
    })
    .strict(),
  z.object({ id: identifier, teacherNotes, type: z.literal("grammar"), ref: reference }).strict(),
  z
    .object({
      id: identifier,
      teacherNotes,
      type: z.literal("example"),
      ref: reference,
      reveal: z.boolean().default(false),
    })
    .strict(),
  z.object({ id: identifier, teacherNotes, type: z.literal("quiz"), ref: reference }).strict(),
  z
    .object({
      id: identifier,
      teacherNotes,
      type: z.literal("note"),
      title: draftText(200),
      body: draftText(2000),
    })
    .strict(),
  z
    .object({
      id: identifier,
      teacherNotes,
      type: z.literal("image"),
      src: draftText(500),
      alt: draftText(300),
      caption: draftText(300).optional(),
    })
    .strict(),
  z
    .object({
      id: identifier,
      teacherNotes,
      type: z.literal("dialogue"),
      title: draftText(200),
      lines: z
        .array(
          z.object({ speaker: draftText(40), jp: draftText(300), vi: draftText(300) }).strict(),
        )
        .max(MAX_DIALOGUE_LINES),
      reveal: z.boolean().default(false),
    })
    .strict(),
  z
    .object({
      id: identifier,
      teacherNotes,
      type: z.literal("table"),
      title: draftText(200),
      columns: z.array(draftText(80)).max(MAX_TABLE_COLUMNS),
      rows: z.array(z.array(draftText(120)).max(MAX_TABLE_COLUMNS)).max(MAX_TABLE_ROWS),
      revealLastColumn: z.boolean().default(false),
    })
    .strict(),
]);

// Passage and grading profile belong to the question, so editing it must keep them: a reading
// question would lose its text and a Chinese question would fall back to the Japanese rules.
const questionFields = {
  id: identifier,
  // Exam material (JLPT official workbooks): the もんだい heading, a booklet picture and the
  // credit; checked strictly when the lesson is published.
  instruction: draftText(500).optional(),
  passage: draftText(MAX_PASSAGE_LENGTH).optional(),
  prompt: draftText(500),
  image: draftText(500).optional(),
  source: z
    .object({
      credit: draftText(200),
      url: draftText(500),
      audioUrl: draftText(500).optional(),
    })
    .strict()
    .optional(),
  explain: draftText(1000),
  points: z.number().int().min(0).max(100),
  tags: z.array(z.string().max(40)).max(10).default([]),
  gradingProfile: z.enum(GRADING_PROFILES).optional(),
};

const draftChoiceSchema = z
  .object({
    ...questionFields,
    type: z.literal("choice"),
    options: z.array(draftText(120)).max(8),
    multiple: z.boolean().default(false),
    answer: z.array(z.number().int().nonnegative()).max(8),
  })
  .strict();

const draftFillSchema = z
  .object({
    ...questionFields,
    type: z.literal("fill"),
    inputMode: z.enum(INPUT_MODES).default("hiragana"),
    kanjiStrict: z.boolean().default(false),
    answer: z.array(draftText(120)).max(10),
  })
  .strict();

const listeningFields = {
  audio,
  // A JLPT N4 official script with furigana on every kanji runs to about 730 characters; the
  // editor's own field still stops typing at 500.
  transcript: draftText(1000),
  maxListens: z.number().int().min(1).max(MAX_RECORDED_LISTENS).nullable().default(null),
};

const draftListenSchema = z
  .object({
    ...questionFields,
    ...listeningFields,
    type: z.literal("listen"),
    responseType: z.enum(["choice", "fill"]),
    options: z.array(draftText(120)).max(8).optional(),
    answer: z.union([
      z.array(z.number().int().nonnegative()).max(8),
      z.array(draftText(120)).max(10),
    ]),
  })
  .strict();

const draftDictationSchema = z
  .object({
    ...questionFields,
    ...listeningFields,
    type: z.literal("dictation"),
    inputMode: z.enum(INPUT_MODES).default("hiragana"),
    kanjiStrict: z.boolean().default(false),
    answer: z.array(draftText(120)).max(10),
  })
  .strict();

// Pieces stay as typed, blank lines included, and the limits apply at publish; the generous
// bounds here only keep a draft from growing without end.
const draftOrderSchema = z
  .object({
    ...questionFields,
    type: z.literal("order"),
    tokens: z.array(z.object({ id: identifier, text: draftText(200) }).strict()).max(30),
    answer: z.array(identifier).max(30),
  })
  .strict();

// The columns stay as typed while editing, row n paired with row n (a column may be longer for a
// moment); publishing drops blank rows and stores the right column in a fixed shuffle.
const draftMatchSchema = z
  .object({
    ...questionFields,
    type: z.literal("match"),
    left: z.array(draftText(200)).max(30),
    right: z.array(draftText(200)).max(30),
    answer: z
      .array(z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]))
      .max(30),
  })
  .strict();

// Other question types are kept exactly as authored; the web editor shows them read-only.
const draftQuestionSchema = z.union([
  draftChoiceSchema,
  draftFillSchema,
  draftListenSchema,
  draftDictationSchema,
  draftOrderSchema,
  draftMatchSchema,
  questionSchema,
]);

export const draftContentSchema = z
  .object({
    schemaVersion: z.literal(1),
    vocab: z.array(draftVocabSchema).max(MAX_VOCAB_ITEMS),
    grammar: z.array(draftGrammarSchema).max(100),
    slides: z.array(draftSlideSchema).max(200),
    questions: z.array(draftQuestionSchema).max(MAX_QUESTIONS),
  })
  .strict()
  .superRefine((content, context) => {
    const ids = collectItemIds(content);
    if (new Set(ids).size !== ids.length) {
      context.addIssue({ code: "custom", message: "Lesson item IDs must be unique." });
    }
  });

export const draftMetadataSchema = z
  .object({
    title: draftText(160),
    titleJa: draftText(160),
    summary: draftText(500),
    order: z.number().int().min(0).max(999),
    courseId: identifier,
  })
  .strict();

export type DraftContent = z.infer<typeof draftContentSchema>;
export type DraftMetadata = z.infer<typeof draftMetadataSchema>;
export type DraftVocab = DraftContent["vocab"][number];
export type DraftGrammar = DraftContent["grammar"][number];
export type DraftSlide = DraftContent["slides"][number];
export type DraftQuestion = DraftContent["questions"][number];
export type SlideType = DraftSlide["type"];

export interface LessonDraftState {
  metadata: DraftMetadata;
  content: DraftContent;
}

const lessonDraftStateSchema = z
  .object({ metadata: draftMetadataSchema, content: draftContentSchema })
  .strict();

export const EMPTY_DRAFT_CONTENT: DraftContent = {
  schemaVersion: 1,
  vocab: [],
  grammar: [],
  slides: [],
  questions: [],
};

export function parseLessonDraftState(value: unknown): LessonDraftState {
  if (new TextEncoder().encode(JSON.stringify(value ?? null)).length > MAX_DRAFT_BYTES) {
    throw new Error("Lesson draft is too large.");
  }
  return lessonDraftStateSchema.parse(value);
}

function collectItemIds(content: Pick<DraftContent, "vocab" | "grammar" | "slides" | "questions">) {
  return [...content.vocab, ...content.grammar, ...content.slides, ...content.questions].map(
    (item) => item.id,
  );
}

const ID_PREFIXES = { vocab: "v", grammar: "g", slide: "s", question: "q" } as const;

export type ItemKind = keyof typeof ID_PREFIXES;

export function createItemId(
  kind: ItemKind,
  content: DraftContent,
  random: () => number = Math.random,
) {
  return createUniqueId(ID_PREFIXES[kind], new Set(collectItemIds(content)), random);
}

export function createSlide(type: SlideType, id: string): DraftSlide {
  switch (type) {
    case "title":
      return { id, type, jp: "", vi: "" };
    case "vocab":
      return { id, type, refs: [] };
    case "grammar":
      return { id, type, ref: "" };
    case "example":
      return { id, type, ref: "", reveal: true };
    case "quiz":
      return { id, type, ref: "" };
    case "note":
      return { id, type, title: "", body: "" };
    case "image":
      return { id, type, src: "", alt: "" };
    case "dialogue":
      return {
        id,
        type,
        title: "",
        lines: [
          { speaker: "A", jp: "", vi: "" },
          { speaker: "B", jp: "", vi: "" },
        ],
        reveal: true,
      };
    case "table":
      return { id, type, title: "", columns: [], rows: [], revealLastColumn: false };
  }
}

export function findReferencingSlides(content: DraftContent, itemId: string) {
  return content.slides.filter((slide) =>
    slide.type === "vocab" ? slide.refs.includes(itemId) : "ref" in slide && slide.ref === itemId,
  );
}

export type DraftChoiceQuestion = z.infer<typeof draftChoiceSchema>;
export type DraftFillQuestion = z.infer<typeof draftFillSchema>;
export type DraftOrderQuestion = z.infer<typeof draftOrderSchema>;
export type DraftMatchQuestion = z.infer<typeof draftMatchSchema>;
export type DraftListeningQuestion =
  z.infer<typeof draftListenSchema> | z.infer<typeof draftDictationSchema>;
export type EditableDraftQuestion =
  | DraftChoiceQuestion
  | DraftFillQuestion
  | DraftOrderQuestion
  | DraftMatchQuestion
  | DraftListeningQuestion;

export function isEditableQuestion(question: DraftQuestion): question is EditableDraftQuestion {
  return ["choice", "fill", "order", "match", "listen", "dictation"].includes(question.type);
}

// Slides show quizzes without audio, so only choice and fill questions can be referenced.
export function isQuizQuestion(
  question: DraftQuestion,
): question is DraftChoiceQuestion | DraftFillQuestion {
  return question.type === "choice" || question.type === "fill";
}

export function isListeningDraft(question: DraftQuestion): question is DraftListeningQuestion {
  return question.type === "listen" || question.type === "dictation";
}

export interface PublishProblem {
  section: "info" | "vocab" | "grammar" | "questions" | "slides";
  itemId?: string;
  message: string;
}

const blank = (value: string | undefined) => !value || !value.trim();

function isAllowedMedia(source: string) {
  if (source.startsWith("/") && !source.startsWith("//") && !source.includes("\\")) {
    return !source.split("/").includes("..");
  }
  try {
    return new URL(source).protocol === "https:";
  } catch {
    return false;
  }
}

function describeMetadataProblems(metadata: DraftMetadata): PublishProblem[] {
  const problems: PublishProblem[] = [];
  if (blank(metadata.title)) {
    problems.push({ section: "info", message: "Nhập tiêu đề tiếng Việt." });
  }
  if (blank(metadata.titleJa)) {
    problems.push({ section: "info", message: "Nhập tiêu đề tiếng Nhật." });
  }
  if (blank(metadata.summary)) {
    problems.push({ section: "info", message: "Nhập tóm tắt bài." });
  }
  if (metadata.order < 1) {
    problems.push({ section: "info", message: "Thứ tự bài là số từ 1 đến 999." });
  }
  return problems;
}

function describeVocabProblems(content: DraftContent): PublishProblem[] {
  return content.vocab.flatMap((item, index) => {
    const label = `Từ vựng ${index + 1}${item.jp ? ` (${item.jp})` : ""}`;
    const missing = [
      blank(item.jp) && "cách đọc kana",
      blank(item.romaji) && "romaji",
      blank(item.vi) && "nghĩa tiếng Việt",
    ].filter(Boolean);
    if (!missing.length && item.image?.trim() && !isAllowedMedia(item.image.trim())) {
      return [
        {
          section: "vocab" as const,
          itemId: item.id,
          message: `${label}: đường dẫn hình phải là /đường-dẫn trong site hoặc https://.`,
        },
      ];
    }
    return missing.length
      ? [
          {
            section: "vocab" as const,
            itemId: item.id,
            message: `${label}: thiếu ${missing.join(", ")}.`,
          },
        ]
      : [];
  });
}

function describeGrammarProblems(content: DraftContent): PublishProblem[] {
  return content.grammar.flatMap((item, index) => {
    const label = `Mẫu câu ${index + 1}${item.pattern ? ` (${item.pattern})` : ""}`;
    const problems: PublishProblem[] = [];
    const missing = [
      blank(item.pattern) && "mẫu",
      blank(item.vi) && "nghĩa",
      blank(item.explain) && "giải thích",
    ].filter(Boolean);
    if (missing.length) {
      problems.push({
        section: "grammar",
        itemId: item.id,
        message: `${label}: thiếu ${missing.join(", ")}.`,
      });
    }
    if (!item.examples.length) {
      problems.push({
        section: "grammar",
        itemId: item.id,
        message: `${label}: cần ít nhất một câu ví dụ.`,
      });
    }
    item.examples.forEach((example, exampleIndex) => {
      if (blank(example.jp) || blank(example.vi)) {
        problems.push({
          section: "grammar",
          itemId: item.id,
          message: `${label}: ví dụ ${exampleIndex + 1} cần cả câu tiếng Nhật và nghĩa.`,
        });
      }
    });
    return problems;
  });
}

const MISSING_AUDIO =
  "chưa có audio nên chưa xuất bản được. Reng chưa tạo audio ngay trên web: xóa câu nghe này, hoặc nhờ quản trị viên Reng tạo audio.";

// "1–3, 7, 9–12" for question numbers in order.
function formatNumberRanges(numbers: readonly number[]) {
  const ranges: string[] = [];
  numbers.forEach((number, index) => {
    const isRangeStart = index === 0 || numbers[index - 1] !== number - 1;
    const isRangeEnd = index === numbers.length - 1 || numbers[index + 1] !== number + 1;
    if (isRangeStart && isRangeEnd) {
      ranges.push(String(number));
    } else if (isRangeStart) {
      ranges.push(`${number}`);
    } else if (isRangeEnd) {
      ranges[ranges.length - 1] += `–${number}`;
    }
  });
  return ranges.join(", ");
}

// A listening set waiting for audio would list the same sentence for every question, so the
// questions missing only their audio share one line.
function describeQuestionProblems(content: DraftContent): PublishProblem[] {
  const problems = describeEachQuestion(content);
  const missingAudio = problems.filter((problem) => problem.message.endsWith(MISSING_AUDIO));
  if (missingAudio.length < 2) {
    return problems;
  }
  const numbers = missingAudio.map((problem) =>
    content.questions.findIndex((question) => question.id === problem.itemId),
  );
  return [
    ...problems.filter((problem) => !missingAudio.includes(problem)),
    {
      section: "questions",
      itemId: missingAudio[0].itemId,
      message: `Câu luyện ${formatNumberRanges(numbers.map((index) => index + 1))}: ${missingAudio.length} câu nghe chưa có audio nên chưa xuất bản được. Reng chưa tạo audio ngay trên web: xóa các câu này, hoặc nhờ quản trị viên Reng tạo audio.`,
    },
  ];
}

function describeEachQuestion(content: DraftContent): PublishProblem[] {
  return content.questions.flatMap((question, index): PublishProblem[] => {
    const label = `Câu luyện ${index + 1}`;
    const problem = (message: string) => [
      { section: "questions" as const, itemId: question.id, message: `${label}: ${message}` },
    ];
    if (!isEditableQuestion(question)) {
      return questionSchema.safeParse(question).success ? [] : problem("dữ liệu chưa hợp lệ.");
    }
    if (blank(question.prompt)) {
      return problem("nhập đề bài.");
    }
    if (blank(question.explain)) {
      return problem("nhập giải thích đáp án.");
    }
    if (question.points < 1) {
      return problem("điểm là số nguyên từ 1 đến 100.");
    }
    const passageProblem = describePassageProblem(question.passage);
    if (passageProblem) {
      return problem(passageProblem);
    }
    if (isListeningDraft(question) && blank(question.transcript)) {
      return problem("nhập lời nghe tiếng Nhật để tạo audio.");
    }
    const answerProblem = describeAnswerProblem(question);
    if (answerProblem) {
      return problem(answerProblem);
    }
    const furiganaProblem = describeFuriganaProblem(question);
    if (furiganaProblem) {
      return problem(furiganaProblem);
    }
    // Audio comes last: it is generated from the saved transcript once the question is ready.
    if (isListeningDraft(question) && !question.audio) {
      return problem(MISSING_AUDIO);
    }
    return [];
  });
}

// Furigana in exercise text is written {漢字|かんじ}, as in the reader. A reading goes over kanji
// or a number ({8つ|やっつ} for counters), and it must never give away what a question asks.
const KANA_READING = /^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u;
const READABLE_BASE = /[\p{Script=Han}\p{Nd}]/u;

// What the learner reads while answering; the explanation and transcript come afterwards.
function textsShownWhileAnswering(question: EditableDraftQuestion) {
  const texts = [question.prompt, question.passage ?? ""];
  if (question.type === "choice" || question.type === "listen") {
    texts.push(...(question.options ?? []));
  }
  if (question.type === "order") {
    texts.push(...question.tokens.map((token) => token.text));
  }
  if (question.type === "match") {
    texts.push(...question.left, ...question.right);
  }
  return texts;
}

function typedAnswers(question: EditableDraftQuestion) {
  if (question.type === "fill" || question.type === "dictation") {
    return question.answer;
  }
  if (question.type === "listen" && question.responseType === "fill") {
    return question.answer.filter((item): item is string => typeof item === "string");
  }
  return [];
}

function correctOptions(question: EditableDraftQuestion) {
  const isChoice =
    question.type === "choice" ||
    (question.type === "listen" && question.responseType === "choice");
  if (!isChoice) {
    return [];
  }
  const options = question.options ?? [];
  return question.answer
    .map((index) => (typeof index === "number" ? options[index] : undefined))
    .filter((option): option is string => option !== undefined);
}

function describeFuriganaProblem(question: EditableDraftQuestion) {
  const shown = textsShownWhileAnswering(question);
  const texts = [
    ...shown,
    question.explain,
    ...(isListeningDraft(question) ? [question.transcript] : []),
  ];
  if (texts.some(hasBrokenFurigana)) {
    return "furigana viết theo dạng {漢字|かんじ}; kiểm tra lại dấu ngoặc nhọn và dấu |.";
  }
  if (
    texts
      .flatMap(listFuriganaMarks)
      .some((mark) => !READABLE_BASE.test(mark.base) || !KANA_READING.test(mark.reading))
  ) {
    return "furigana đặt trên chữ Hán và ghi cách đọc bằng kana, ví dụ {学校|がっこう}.";
  }
  if (typedAnswers(question).some((answer) => /[{}]/.test(answer))) {
    return "đáp án học viên gõ không dùng furigana; chỉ ghi chữ cần gõ.";
  }
  // An official exam (tag official:…) prints its furigana as the booklet does; the guesses below
  // misfire on its long passages (はい of 入 against 2はい, の of 飲 against the particle の).
  if (question.tags.some((tag) => tag.startsWith("official:"))) {
    return null;
  }
  // Reading questions ask exactly what furigana would show.
  if (question.tags.includes("kanji") && shown.some((text) => listFuriganaMarks(text).length)) {
    return "câu luyện kanji không đặt furigana ở đề và lựa chọn, vì học viên sẽ thấy cách đọc.";
  }
  const promptReadings = [question.prompt, question.passage ?? ""]
    .flatMap(listFuriganaMarks)
    .map((mark) => mark.reading);
  const answers = [...typedAnswers(question), ...correctOptions(question).map(toPlainJapanese)]
    .map((answer) => answer.trim())
    .filter(Boolean);
  if (promptReadings.some((reading) => answers.includes(reading))) {
    return "furigana trên đề trùng đáp án, học viên sẽ thấy đáp án; bỏ furigana ở chữ đang hỏi.";
  }
  // "「がっこう」はどれ？" with {学校|がっこう} on the right option shows which one it is.
  const plainPrompt = toPlainJapanese(`${question.prompt} ${question.passage ?? ""}`);
  if (
    correctOptions(question)
      .flatMap(listFuriganaMarks)
      .some((mark) => mark.reading.length > 1 && plainPrompt.includes(mark.reading))
  ) {
    return "furigana ở đáp án đúng trùng chữ trong đề, học viên sẽ đoán ra; bỏ furigana ở các lựa chọn.";
  }
  return null;
}

/** Furigana problems alone, for scripts that publish banks without the full editor checks. */
export function findFuriganaProblems(questions: readonly DraftQuestion[]): PublishProblem[] {
  return questions.flatMap((question, index): PublishProblem[] => {
    const message = isEditableQuestion(question) ? describeFuriganaProblem(question) : null;
    return message
      ? [
          {
            section: "questions",
            itemId: question.id,
            message: `Câu luyện ${index + 1}: ${message}`,
          },
        ]
      : [];
  });
}

function describeChoiceProblem(options: readonly string[], answer: readonly number[]) {
  if (options.length < 2 || options.some(blank)) {
    return "cần ít nhất 2 lựa chọn và không để trống lựa chọn nào.";
  }
  // Two identical options look alike to the learner, but only the marked one counts.
  if (new Set(options.map((option) => option.trim())).size !== options.length) {
    return "có hai lựa chọn giống nhau; sửa để mỗi lựa chọn khác nhau.";
  }
  if (
    !answer.length ||
    answer.some((index) => index >= options.length) ||
    new Set(answer).size !== answer.length
  ) {
    return "chọn đáp án đúng trong các lựa chọn.";
  }
  return null;
}

function describeTextAnswerProblem(answer: readonly (string | number)[], kanjiStrict: boolean) {
  const answers = answer.filter((item): item is string => typeof item === "string" && !blank(item));
  if (!answers.length) {
    return "nhập ít nhất một đáp án được chấp nhận.";
  }
  if (kanjiStrict && !answers.every(containsKanji)) {
    return "đã bật kanji bắt buộc nên mọi đáp án phải chứa kanji.";
  }
  return null;
}

function describeAnswerProblem(question: EditableDraftQuestion) {
  switch (question.type) {
    case "order": {
      const pieces = toOrderPieces(question);
      // Imported questions may name pieces outside the answer; editing rewrites them in order.
      if (
        pieces.length !== question.tokens.length ||
        new Set(question.answer).size !== question.answer.length
      ) {
        return "mỗi mảnh phải có trong đáp án đúng một lần; nhập lại các mảnh theo thứ tự câu.";
      }
      return describeOrderPiecesProblem(pieces);
    }
    case "match": {
      const columns = toMatchColumns(question);
      return describeMatchProblem(columns.left, columns.right);
    }
    case "choice": {
      const choiceProblem = describeChoiceProblem(question.options, question.answer);
      if (choiceProblem) {
        return choiceProblem;
      }
      return !question.multiple && question.answer.length !== 1
        ? "câu một đáp án chỉ được có một lựa chọn đúng."
        : null;
    }
    case "listen": {
      if (question.responseType === "fill") {
        return describeTextAnswerProblem(question.answer, false);
      }
      const indexes = question.answer.filter((item): item is number => typeof item === "number");
      if (indexes.length !== question.answer.length) {
        return "chọn đáp án đúng trong các lựa chọn.";
      }
      const choiceProblem = describeChoiceProblem(question.options ?? [], indexes);
      if (choiceProblem) {
        return choiceProblem;
      }
      return indexes.length !== 1 ? "câu nghe chọn đáp án chỉ có một lựa chọn đúng." : null;
    }
    case "fill":
    case "dictation":
      return describeTextAnswerProblem(question.answer, question.kanjiStrict);
  }
}

function describeSlideProblems(content: DraftContent): PublishProblem[] {
  if (!content.slides.length) {
    return [{ section: "slides", message: "Bài cần ít nhất một slide." }];
  }
  const vocabIds = new Set(content.vocab.map((item) => item.id));
  const grammarIds = new Set(content.grammar.map((item) => item.id));
  const quizIds = new Set(content.questions.filter(isQuizQuestion).map((item) => item.id));
  return content.slides.flatMap((slide, index): PublishProblem[] => {
    const problem = (message: string) => [
      { section: "slides" as const, itemId: slide.id, message: `Slide ${index + 1}: ${message}` },
    ];
    switch (slide.type) {
      case "title":
        if (slide.image?.trim() && !isAllowedMedia(slide.image.trim())) {
          return problem("đường dẫn hình phải là /đường-dẫn trong site hoặc https://.");
        }
        return blank(slide.jp) || blank(slide.vi)
          ? problem("nhập dòng tiếng Nhật và tiếng Việt.")
          : [];
      case "vocab":
        if (!slide.refs.length) {
          return problem("chọn từ 1 đến 8 từ vựng.");
        }
        return slide.refs.every((ref) => vocabIds.has(ref)) &&
          new Set(slide.refs).size === slide.refs.length
          ? []
          : problem("có từ vựng không còn trong bài.");
      case "grammar":
      case "example":
        return grammarIds.has(slide.ref) ? [] : problem("chọn mẫu câu.");
      case "quiz":
        return quizIds.has(slide.ref) ? [] : problem("chọn câu luyện trắc nghiệm hoặc điền từ.");
      case "note":
        return blank(slide.title) || blank(slide.body)
          ? problem("nhập tiêu đề và nội dung ghi chú.")
          : [];
      case "image":
        if (!isAllowedMedia(slide.src.trim())) {
          return problem("đường dẫn ảnh phải là /đường-dẫn trong site hoặc https://.");
        }
        return blank(slide.alt) ? problem("nhập mô tả ảnh cho người không nhìn thấy.") : [];
      case "dialogue":
        if (blank(slide.title)) {
          return problem("nhập tiêu đề hội thoại.");
        }
        if (!slide.lines.length) {
          return problem("thêm ít nhất một lượt thoại.");
        }
        return slide.lines.some((line) => blank(line.speaker) || blank(line.jp) || blank(line.vi))
          ? problem("mỗi lượt thoại cần người nói, câu tiếng Nhật và nghĩa tiếng Việt.")
          : [];
      case "table":
        if (blank(slide.title)) {
          return problem("nhập tiêu đề bảng.");
        }
        if (!slide.columns.length || slide.columns.some(blank)) {
          return problem("dòng đầu của bảng là tiêu đề cột và không được để trống.");
        }
        if (!slide.rows.length) {
          return problem("bảng cần ít nhất một hàng dưới dòng tiêu đề.");
        }
        return slide.rows.every((row) => row.length === slide.columns.length)
          ? []
          : problem(`mỗi hàng cần đúng ${slide.columns.length} ô như dòng tiêu đề.`);
    }
  });
}

// The result goes straight into the strict schema, so it stays untyped here.
function withoutBlankOptionals(item: object, keys: readonly string[]) {
  const copy: Record<string, unknown> = { ...item };
  for (const key of keys) {
    const value = copy[key];
    if (typeof value === "string" && blank(value)) {
      delete copy[key];
    }
  }
  return copy;
}

function trimSlideMedia(slide: DraftSlide) {
  if (slide.type === "image") {
    return { ...slide, src: slide.src.trim() };
  }
  return slide.type === "title" && slide.image !== undefined
    ? { ...slide, image: slide.image.trim() }
    : slide;
}

// Final strict contract shared with the import script and published snapshots.
export function toPublishableContent(content: DraftContent): LessonContent {
  return lessonContentSchema.parse({
    ...content,
    vocab: content.vocab.map((item) =>
      withoutBlankOptionals(
        item.image === undefined ? item : { ...item, image: item.image.trim() },
        ["kanji", "note", "image"],
      ),
    ),
    grammar: content.grammar.map((item) => withoutBlankOptionals(item, ["viMistake"])),
    slides: content.slides.map((slide) =>
      withoutBlankOptionals(trimSlideMedia(slide), ["teacherNotes", "caption", "image"]),
    ),
    questions: content.questions.map(toPublishableQuestion),
  });
}

function toPublishableQuestion(question: DraftQuestion) {
  return withoutBlankOptionals(withPublishableAnswer(question), ["passage"]);
}

function withPublishableAnswer(question: DraftQuestion) {
  const filledAnswers = (answer: readonly (string | number)[]) =>
    answer.filter((item) => typeof item !== "string" || !blank(item));
  switch (question.type) {
    case "fill":
    case "dictation":
      return { ...question, answer: filledAnswers(question.answer) };
    case "listen":
      // Options left over from switching the response type are not part of a typed answer.
      return question.responseType === "fill"
        ? { ...question, options: undefined, answer: filledAnswers(question.answer) }
        : question;
    case "order": {
      // Blank lines left while typing are not pieces.
      const tokens = question.tokens
        .filter((token) => !blank(token.text))
        .map((token) => ({ ...token, text: token.text.trim() }));
      const kept = new Set(tokens.map((token) => token.id));
      return { ...question, tokens, answer: question.answer.filter((id) => kept.has(id)) };
    }
    case "match": {
      const columns = toMatchColumns(question);
      return { ...question, ...toMatchQuestion(filledMatchRows(columns.left, columns.right)) };
    }
    default:
      return question;
  }
}

export function findPublishProblems(state: LessonDraftState): PublishProblem[] {
  const problems = [
    ...describeMetadataProblems(state.metadata),
    ...describeVocabProblems(state.content),
    ...describeGrammarProblems(state.content),
    ...describeQuestionProblems(state.content),
    ...describeSlideProblems(state.content),
  ];
  if (!problems.length) {
    try {
      toPublishableContent(state.content);
    } catch {
      problems.push({
        section: "info",
        message: "Nội dung chưa khớp định dạng bài học. Kiểm tra lại các mục.",
      });
    }
  }
  return problems;
}

// Vocabulary and examples fall back to device speech; listening questions cannot publish.
export function countMissingAudio(content: DraftContent) {
  return (
    content.vocab.filter((item) => !item.audio).length +
    content.grammar.flatMap((item) => item.examples).filter((example) => !example.audio).length
  );
}

export function countMissingListeningAudio(content: DraftContent) {
  return content.questions.filter(isListeningDraft).filter((question) => !question.audio).length;
}

export function listAudioHashes(content: DraftContent) {
  return [
    ...new Set(
      [
        ...content.vocab.map((item) => item.audio),
        ...content.grammar.flatMap((item) => item.examples.map((example) => example.audio)),
        ...content.questions.filter(isListeningDraft).map((question) => question.audio),
      ].filter((hash): hash is string => Boolean(hash)),
    ),
  ];
}
