import { jlptPartOf } from "@/lib/jlpt-parts";

// The listening section of a mock exam runs like the exam room: the clips play one after another
// with a pause to mark the answer, and nobody chooses when a question starts. The pauses follow
// the recordings of the official tests, where a short reply (発話表現, 即時応答) gets less time
// than a conversation question; Reng's clips are cut per question, so the pause is added here.
const ANSWER_SECONDS: Record<string, number> = {
  "listening-task": 12,
  "listening-point": 12,
  "listening-utterance": 8,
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
  clipIds: readonly string[],
  listens: Readonly<Record<string, number>>,
) {
  const index = clipIds.findIndex((id) => (listens[id] ?? 0) === 0);
  return index === -1 ? clipIds.length : index;
}
