import { useSyncExternalStore } from "react";

// How a long set is shown on a wide screen: one question at a time (as on a phone) or all at once.
// The choice is kept per browser; phones always show one question.
export type AttemptView = "single" | "all";

const ATTEMPT_VIEW_KEY = "reng-attempt-view";

export function readAttemptView(): AttemptView {
  try {
    return localStorage.getItem(ATTEMPT_VIEW_KEY) === "all" ? "all" : "single";
  } catch {
    return "single";
  }
}

// Storage can be blocked; the choice then lasts for this page only.
export function saveAttemptView(view: AttemptView) {
  try {
    localStorage.setItem(ATTEMPT_VIEW_KEY, view);
  } catch {
    // Nothing else depends on it.
  }
}

// The width at which learner.css shows one question whatever the choice above.
const PHONE_QUERY = "(max-width: 600px)";

function subscribePhoneWidth(listener: () => void) {
  const query = window.matchMedia(PHONE_QUERY);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

/** Whether the screen is narrow enough to show one question at a time regardless of the choice. */
export function useIsPhoneWidth() {
  return useSyncExternalStore(
    subscribePhoneWidth,
    () => window.matchMedia(PHONE_QUERY).matches,
    () => false,
  );
}
