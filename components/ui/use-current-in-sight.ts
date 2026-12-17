"use client";

import { useEffect, useRef } from "react";

import type { RefObject } from "react";

/**
 * A bar of links that scrolls sideways on a narrow screen: keeps the current one (aria-current) in
 * sight. A bar the person has already moved before the script started stays where they put it:
 * pulling it back would slide the link away from under their finger.
 */
export function useCurrentInSight(barRef: RefObject<HTMLElement | null>, current?: string) {
  const shown = useRef<string | undefined>(undefined);
  useEffect(() => {
    const bar = barRef.current;
    const link = bar?.querySelector<HTMLElement>("[aria-current]");
    // Running again for the same link (strict mode in development) is still the start.
    const isStart = shown.current === undefined || shown.current === current;
    const wasMoved = isStart && bar !== null && bar.scrollLeft > 0;
    shown.current = current;
    if (bar && link && !wasMoved && bar.scrollWidth > bar.clientWidth) {
      bar.scrollLeft = link.offsetLeft - (bar.clientWidth - link.offsetWidth) / 2;
    }
  }, [barRef, current]);
}
