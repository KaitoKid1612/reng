"use client";

import { useEffect, useRef } from "react";
import { Ellipsis } from "lucide-react";

import type { ReactNode } from "react";

interface RowMenuProps {
  // Names the button, e.g. "Thao tác khác với Bài 1".
  label: string;
  children: ReactNode;
}

/** The less used actions of a row behind one button; a tap outside or Escape closes them. */
export function RowMenu({ label, children }: RowMenuProps) {
  const menuRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      const menu = menuRef.current;
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) {
        menu.open = false;
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      const menu = menuRef.current;
      if (event.key === "Escape" && menu?.open) {
        const hadFocus = menu.contains(document.activeElement);
        menu.open = false;
        if (hadFocus) {
          menu.querySelector("summary")?.focus();
        }
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <details ref={menuRef} className="row-menu">
      <summary aria-label={label}>
        <Ellipsis size={20} aria-hidden="true" />
      </summary>
      <div className="row-menu-panel">{children}</div>
    </details>
  );
}
