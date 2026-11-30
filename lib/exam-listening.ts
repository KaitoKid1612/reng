import { jlptPartOf } from "@/lib/jlpt-parts";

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
