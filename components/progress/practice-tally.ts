"use client";

import { useSyncExternalStore } from "react";

import { playFeedbackSound } from "@/components/feedback-sound";
import { formatPracticeTally, parseDailyGoal, parsePracticeTally } from "@/lib/daily-goal";
import { toStudyDay } from "@/lib/study-days";

import type { DailyGoal } from "@/lib/daily-goal";

// Self-study keeps no score on the server, so the questions answered there today are counted in
// the browser. The goal is a choice of the browser too.
const TALLY_KEY = "reng-practice-tally";
const GOAL_KEY = "reng-daily-goal";
const REACHED_KEY = "reng-goal-reached";
const CHANGE_EVENT = "reng-daily-goal-change";

function readStored(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function store(key: string, value: string | null) {
  try {
    if (value === null) {
      window.localStorage.removeItem(key);
    } else {
      window.localStorage.setItem(key, value);
    }
  } catch {
    // A browser that keeps nothing (private mode) counts the server's record only.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onChange);
  // A page left open overnight starts the new day at zero when it is looked at again.
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}

function readTally() {
  return parsePracticeTally(readStored(TALLY_KEY), toStudyDay(new Date())).count;
}

/** One answer of a self-study practice: its sound, and one more question for today's goal. */
export function recordPracticeAnswer(isCorrect: boolean) {
  playFeedbackSound(isCorrect ? "correct" : "wrong");
  const day = toStudyDay(new Date());
  store(TALLY_KEY, formatPracticeTally({ day, count: readTally() + 1 }));
}

/** Called when someone signs out: the next person of this browser starts from zero. */
export function forgetPracticeTally() {
  store(TALLY_KEY, null);
  store(REACHED_KEY, null);
}

/** Questions practised on this browser today, 0 on the server. */
export function usePracticeTally() {
  return useSyncExternalStore(subscribe, readTally, () => 0);
}

export function saveDailyGoal(goal: DailyGoal) {
  store(GOAL_KEY, String(goal));
}

export function useDailyGoal() {
  return useSyncExternalStore(
    subscribe,
    () => parseDailyGoal(readStored(GOAL_KEY)),
    () => parseDailyGoal(null),
  );
}

export function markGoalCelebrated() {
  store(REACHED_KEY, toStudyDay(new Date()));
}

/** Whether today's goal was already celebrated here: the paper flies once a day. */
export function useGoalCelebrated() {
  return useSyncExternalStore(
    subscribe,
    () => readStored(REACHED_KEY) === toStudyDay(new Date()),
    () => true,
  );
}
