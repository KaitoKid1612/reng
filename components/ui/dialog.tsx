"use client";

import { X } from "lucide-react";
import { useId, useLayoutEffect, useRef } from "react";

import type { MouseEvent, ReactNode } from "react";

interface DialogProps {
  title: string;
  /** Called when the person closes it: the close button, Esc or a click outside. */
  onClose: () => void;
  children: ReactNode;
}

/**
 * A modal over the page for one short task, so a list does not jump around while one of its rows
 * is edited. The native dialog keeps the focus inside and gives it back to the opener. Render it
 * only while it is open.
 */
export function Dialog({ title, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // A layout effect: its cleanup runs while the dialog is still in the page, and only then does
  // closing it give the focus back.
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  // The box has no padding of its own, so only a click on the backdrop lands on the dialog itself.
  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  return (
    <dialog
      ref={ref}
      className="dialog"
      aria-labelledby={titleId}
      onClick={handleClick}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="dialog-body">
        <div className="dialog-heading">
          <h2 id={titleId}>{title}</h2>
          <button
            type="button"
            className="dialog-close"
            onClick={onClose}
            aria-label="Đóng hộp này"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
