import { isListeningPromptSpoken, jlptPartOf, printedListeningQuestion } from "@/lib/jlpt-parts";

// The listening section of a mock exam runs like the exam room: the clips play one after another
// with a pause to mark the answer, and nobody chooses when a question starts. The pauses are those
// of a real N4 recording (12/2025, measured when it was cut: 12/12/10/8 seconds by もんだい);
// Reng's clips are cut per question without that pause, so it is added here.
const ANSWER_SECONDS: Record<string, number> = {
  "listening-task": 12,
  "listening-point": 12,
  "listening-utterance": 10,
  "listening-response": 8,
};
export const DEFAULT_ANSWER_SECONDS = 10;

export function answerSecondsFor(question: { type: string; tags: readonly string[] }) {
  const part = jlptPartOf(question);
  return (part && ANSWER_SECONDS[part.tag]) ?? DEFAULT_ANSWER_SECONDS;
}

/**
 * Where the run starts: the first clip not heard yet. A clip plays once, so after a reload the
 * section goes on from the next unheard question; heard ones are not played again.
 */
export function firstUnheardClip(
  // null for a clip without audio, which is never heard and never holds the run back.
  clipIds: readonly (string | null)[],
  listens: Readonly<Record<string, number>>,
) {
  const index = clipIds.findIndex((id) => id !== null && (listens[id] ?? 0) === 0);
  return index === -1 ? clipIds.length : index;
}

// The instructions the real N4/N5 booklet prints before each listening もんだい (copied from the
// 12/2024 test). A Reng 発話表現 has no picture, so its instruction leaves the picture out.
const BOOKLET_INSTRUCTIONS: Record<number, string> = {
  1: "もんだい１では、まず　しつもんを　{聞|き}いて　ください。それから　{話|はなし}を　{聞|き}いて、もんだいようしの　１から４の　{中|なか}から、いちばん　いい　ものを　{一|ひと}つ　えらんで　ください。",
  2: "もんだい２では、まず　しつもんを　{聞|き}いて　ください。そのあと、もんだいようしを　{見|み}て　ください。{読|よ}む　{時間|じかん}が　あります。それから　{話|はなし}を　{聞|き}いて、もんだいようしの　１から４の　{中|なか}から、いちばん　いい　ものを　{一|ひと}つ　えらんで　ください。",
  3: "もんだい３では、しつもんを　{聞|き}いて　ください。{何|なん}と　{言|い}いますか。１から３の　{中|なか}から、いちばん　いい　ものを　{一|ひと}つ　えらんで　ください。",
  4: "もんだい４では、えなどが　ありません。まず　ぶんを　{聞|き}いて　ください。それから、そのへんじを　{聞|き}いて、１から３の　{中|なか}から、いちばん　いい　ものを　{一|ひと}つ　えらんで　ください。",
};
const SECTION_TAG = /^section:([1-4])$/u;

interface BookletQuestion {
  type: string;
  tags: readonly string[];
  prompt: string;
  transcript?: string | null;
}

/**
 * A mock exam's listening questions as the real booklet prints them: "もんだい１　３ばん" and the
 * もんだい's instruction before its first question, with the question itself left to the clip.
 * Only a Reng prompt whose clip says it is rewritten; an official test already reads this way.
 * Returns, per position, the prompt and instruction to show instead, or null to keep the item.
 */
export function examBookletPrompts(questions: readonly BookletQuestion[]) {
  const numbers = new Map<number, number>();
  return questions.map((question) => {
    if (question.type !== "listen") {
      return null;
    }
    const tag = question.tags.map((item) => SECTION_TAG.exec(item.trim())).find(Boolean);
    const section = tag ? Number(tag[1]) : null;
    if (section === null) {
      return null;
    }
    const number = (numbers.get(section) ?? 0) + 1;
    numbers.set(section, number);
    if (!printedListeningQuestion(question.prompt) || !isListeningPromptSpoken(question)) {
      return null;
    }
    return {
      prompt: `もんだい${toFullWidth(section)}　${toFullWidth(number)}ばん`,
      instruction: number === 1 ? BOOKLET_INSTRUCTIONS[section] : null,
    };
  });
}

function toFullWidth(value: number) {
  return String(value).replace(/[0-9]/gu, (digit) =>
    String.fromCharCode(digit.charCodeAt(0) + 0xfee0),
  );
}
