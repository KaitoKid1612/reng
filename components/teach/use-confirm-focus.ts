"use client";

import { useEffect, useRef } from "react";

/**
 * An inline confirm replaces the button that opened it, which would drop the keyboard focus to
 * the page body. Opening moves the focus to the confirm button; closing puts it back on the
 * trigger. Nothing moves on the first render.
 */
export function useConfirmFocus(isConfirming: boolean) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const hasToggled = useRef(false);
  useEffect(() => {
    if (!hasToggled.current) {
      hasToggled.current = true;
      return;
    }
    (isConfirming ? confirmRef : triggerRef).current?.focus();
  }, [isConfirming]);
  return { triggerRef, confirmRef };
}
