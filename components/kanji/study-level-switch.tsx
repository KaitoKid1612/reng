"use client";

import { saveStudyLevel } from "@/components/kanji/use-study-level";
import { KANJI_LEVEL_LABELS, KANJI_LEVELS } from "@/lib/kanji-levels";

import type { KanjiLevel } from "@/lib/kanji-levels";

interface StudyLevelSwitchProps {
  level: KanjiLevel;
  // What the choice changes, e.g. "Cấp độ của chữ hôm nay".
  label: string;
}

/** Picks the JLPT level of the kanji of the day and of the games beside it. */
export function StudyLevelSwitch({ level, label }: StudyLevelSwitchProps) {
  return (
    <div className="study-levels" role="group" aria-label={label}>
      {KANJI_LEVELS.map((item) => (
        <button
          key={item}
          type="button"
          aria-pressed={item === level}
          onClick={() => saveStudyLevel(item)}
        >
          {KANJI_LEVEL_LABELS[item]}
        </button>
      ))}
    </div>
  );
}
