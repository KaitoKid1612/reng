"use client";

import { useSyncExternalStore } from "react";

// The best timed score of a level (or group), kept in the browser under bestScoreKey(). A save
// tells every reader on the page; another tab hears it through the storage event.
const BEST_CHANGE_EVENT = "reng-kanji-challenge-best";

function readBest(key: string) {
  try {
    const value = Number(window.localStorage.getItem(key));
    return Number.isFinite(value) && value > 0 ? value : 0;
  } catch {
    return 0;
  }
}

export function saveChallengeBest(key: string, value: number) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // A browser that keeps nothing (private mode) only loses the record.
  }
  window.dispatchEvent(new Event(BEST_CHANGE_EVENT));
}

function subscribeBest(onChange: () => void) {
  window.addEventListener(BEST_CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(BEST_CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** The best score kept under a key, 0 before the first timed game and on the server. */
export function useChallengeBest(key: string) {
  return useSyncExternalStore(
    subscribeBest,
    () => readBest(key),
    () => 0,
  );
}
