"use client";

import { useEffect } from "react";

/**
 * Forms disable their button while a save runs, and a disabled button drops the keyboard focus to
 * the page body: the next Tab starts again from the top. This watches the control that started a
 * click or a submit and, once it is enabled again, puts the focus back on it, unless the person
 * has moved the focus somewhere else in the meantime.
 */
export function FocusKeeper() {
  useEffect(() => {
    let observer: MutationObserver | null = null;

    function stop() {
      observer?.disconnect();
      observer = null;
    }

    function watch(element: HTMLElement) {
      stop();
      const current = new MutationObserver(() => {
        if (!element.isConnected) {
          stop();
          return;
        }
        if (element.matches(":disabled")) {
          return;
        }
        stop();
        const active = document.activeElement;
        if (active === null || active === document.body) {
          element.focus({ preventScroll: true });
        }
      });
      // A fieldset disables its controls without touching their own attribute.
      const scope = element.closest("fieldset") ?? element;
      current.observe(scope, {
        attributes: true,
        attributeFilter: ["disabled"],
        subtree: scope !== element,
      });
      observer = current;
    }

    function onClick(event: MouseEvent) {
      const target = event.target instanceof Element ? event.target.closest("button") : null;
      if (target && target === document.activeElement) {
        watch(target);
      }
    }

    function onSubmit() {
      const active = document.activeElement;
      if (active instanceof HTMLElement && active !== document.body) {
        watch(active);
      }
    }

    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      stop();
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
    };
  }, []);
  return null;
}
