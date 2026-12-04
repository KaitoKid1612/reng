"use client";

import { useSyncExternalStore } from "react";

import type { ReactNode } from "react";

interface VocabViewSwitchProps {
  children: ReactNode;
}

type VocabView = "full" | "brief";

// The reader's last view, a per-browser convenience. Storage may be blocked, so the choice made
// on this page is also kept in memory; the server and the first paint show the full view.
const VIEW_STORAGE_KEY = "reng-vocab-view";
let chosenView: VocabView | undefined;
const viewListeners = new Set<() => void>();

function readView(): VocabView {
  if (chosenView) {
    return chosenView;
  }
  try {
    return window.localStorage.getItem(VIEW_STORAGE_KEY) === "brief" ? "brief" : "full";
  } catch {
    return "full";
  }
}

function subscribeView(listener: () => void) {
  viewListeners.add(listener);
  return () => {
    viewListeners.delete(listener);
  };
}

function chooseView(next: VocabView) {
  chosenView = next;
  try {
    window.localStorage.setItem(VIEW_STORAGE_KEY, next);
  } catch {
    // Not remembered for next time; the choice still applies now.
  }
  for (const listener of viewListeners) {
    listener();
  }
}

/**
 * The full view shows each word with its example and notes; the brief view keeps only the word,
 * its reading and meaning, several to a row, for a quick pass over a topic before the exam.
 */
export function VocabViewSwitch({ children }: VocabViewSwitchProps) {
  const view = useSyncExternalStore(subscribeView, readView, () => "full");
  return (
    <div className="vocab-view" data-view={view}>
      <div className="segmented vocab-view-switch" role="group" aria-label="Cách xem từ">
        <button type="button" aria-pressed={view === "full"} onClick={() => chooseView("full")}>
          Đầy đủ
        </button>
        <button type="button" aria-pressed={view === "brief"} onClick={() => chooseView("brief")}>
          Chỉ từ và nghĩa
        </button>
      </div>
      {children}
    </div>
  );
}
