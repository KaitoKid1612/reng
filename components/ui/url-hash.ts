"use client";

import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

export function subscribeHash(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("hashchange", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("hashchange", listener);
  };
}

export function readHash() {
  try {
    return decodeURIComponent(window.location.hash.slice(1));
  } catch {
    // A hand-edited address such as "#%" names nothing on the page.
    return "";
  }
}

/** Puts the choice in the address without a new history entry; replaceState fires no event. */
export function showHash(id: string) {
  window.history.replaceState(null, "", `#${encodeURIComponent(id)}`);
  for (const listener of listeners) {
    listener();
  }
}

/** The part of the address after #, "" on the server and for the first paint. */
export function useHash() {
  return useSyncExternalStore(subscribeHash, readHash, () => "");
}

/**
 * The value of a data attribute on the element that holds the one the address names, or "". A link
 * to something inside a hidden tab, group or page of a list uses it to find what to open.
 */
export function useHashHolder(attribute: string) {
  return useSyncExternalStore(
    subscribeHash,
    () => {
      const hash = readHash();
      const target = hash ? document.getElementById(hash) : null;
      return target?.closest(`[${attribute}]`)?.getAttribute(attribute) ?? "";
    },
    () => "",
  );
}
