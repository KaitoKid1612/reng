// Every browser copy of a draft (lib/local-draft.ts) is stored under this prefix. Kept apart from
// lib/local-draft.ts, which checks copies with Zod, because the sign-out button on every signed-in
// page only needs to remove them.
export const LOCAL_DRAFT_PREFIX = "reng:draft:";

export function clearLocalDrafts() {
  try {
    const keys = Array.from({ length: window.localStorage.length }, (_, index) =>
      window.localStorage.key(index),
    );
    keys
      .filter((key): key is string => key?.startsWith(LOCAL_DRAFT_PREFIX) ?? false)
      .forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Storage can be unavailable in private browsing; there is nothing left to clean up.
  }
}
