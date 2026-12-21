import type { KanaItem } from "@/lib/kana-schema";

export const KANA_SCRIPTS = ["hiragana", "katakana"] as const;
export const KANA_GROUPS = ["basic", "dakuten", "handakuten", "yoon"] as const;
export type KanaScript = (typeof KANA_SCRIPTS)[number];
export type KanaGroup = (typeof KANA_GROUPS)[number];
export const KANA_GROUP_LABELS: Record<KanaGroup, string> = {
  basic: "Âm cơ bản",
  dakuten: "Âm đục",
  handakuten: "Âm nửa đục",
  yoon: "Âm ghép",
};

export type { KanaItem };

export function normalizeRomaji(raw: string) {
  return raw.normalize("NFKC").toLowerCase().trim();
}
export function isCorrect(item: KanaItem, raw: string) {
  return item.acceptedRomaji.includes(normalizeRomaji(raw));
}

export function createSession(
  items: KanaItem[],
  count: number,
  random: () => number = Math.random,
): KanaItem[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result.slice(0, Math.max(0, Math.min(count, result.length)));
}

export interface PracticeRecord {
  itemId: string;
  raw: string;
  correct: boolean;
}
export interface PracticeState {
  phase: "idle" | "answering" | "feedback" | "result";
  items: KanaItem[];
  index: number;
  records: PracticeRecord[];
}
export const initialPractice: PracticeState = {
  phase: "idle",
  items: [],
  index: 0,
  records: [],
};
export type PracticeAction =
  | { type: "start"; items: KanaItem[] }
  | { type: "submit"; raw: string }
  // "Không biết": the learner sees the answer and the item counts as a mistake to practise again.
  | { type: "giveUp" }
  | { type: "next" }
  | { type: "reset" };
export function practiceReducer(state: PracticeState, action: PracticeAction): PracticeState {
  switch (action.type) {
    case "start":
      return action.items.length
        ? { phase: "answering", items: action.items, index: 0, records: [] }
        : initialPractice;
    case "reset":
      return initialPractice;
    case "submit":
    case "giveUp": {
      const raw = action.type === "submit" ? action.raw : "";
      if (state.phase !== "answering" || (action.type === "submit" && !normalizeRomaji(raw))) {
        return state;
      }
      const item = state.items[state.index];
      return {
        ...state,
        phase: "feedback",
        records: [
          ...state.records,
          {
            itemId: item.id,
            raw,
            correct: action.type === "submit" && isCorrect(item, raw),
          },
        ],
      };
    }
    case "next":
      if (state.phase !== "feedback") {
        return state;
      }
      return state.index + 1 === state.items.length
        ? { ...state, phase: "result" }
        : { ...state, phase: "answering", index: state.index + 1 };
  }
}

export interface PracticeMistake {
  item: KanaItem;
  raw: string;
}

export function getPracticeMistakes(state: PracticeState): PracticeMistake[] {
  return state.records
    .filter((record) => !record.correct)
    .map((record) => {
      const item = state.items.find((sessionItem) => sessionItem.id === record.itemId);

      if (!item) {
        throw new Error(`Practice record refers to a missing item: ${record.itemId}`);
      }

      return { item, raw: record.raw };
    });
}
