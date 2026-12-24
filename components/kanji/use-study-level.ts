"use client";

import { useSyncExternalStore } from "react";

import { KANJI_LEVELS } from "@/lib/kanji-levels";

import type { KanjiLevel } from "@/lib/kanji-levels";

// The level a person picked for the kanji of the day and the games beside it, kept in the browser.
// Every reader on the page follows a new choice; another tab hears it through the storage event.
const LEVEL_KEY = "reng-daily-kanji-level";
const LEVEL_CHANGE_EVENT = "reng-daily-kanji-level-change";

// A browser that keeps nothing (private mode) still holds the choice until the page is left.
let pickedOnThisPage: KanjiLevel | undefined;

function readStudyLevel() {
  try {
    const stored = window.localStorage.getItem(LEVEL_KEY);
    return KANJI_LEVELS.find((level) => level === stored) ?? pickedOnThisPage;
  } catch {
    return pickedOnThisPage;
  }
}

export function saveStudyLevel(level: KanjiLevel) {
  pickedOnThisPage = level;
  try {
    window.localStorage.setItem(LEVEL_KEY, level);
  } catch {
    // The choice then lasts for this page only.
  }
  window.dispatchEvent(new Event(LEVEL_CHANGE_EVENT));
}

function subscribeStudyLevel(onChange: () => void) {
  window.addEventListener(LEVEL_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(LEVEL_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The level picked before, or the one that suits the page until a person picks. */
export function useStudyLevel(defaultLevel: KanjiLevel) {
  return useSyncExternalStore(subscribeStudyLevel, readStudyLevel, () => undefined) ?? defaultLevel;
}
