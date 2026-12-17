"use client";

import { useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { showToast } from "@/components/ui/toast";

import type { AdminActionState } from "@/app/actions/admin";

interface ConfirmActionButtonProps {
  label: string;
  /** Whom or what it is about, read after the label where many rows share one. */
  subject: string;
  title: string;
  description: string;
  confirmLabel: string;
  isDanger?: boolean;
  action: () => Promise<AdminActionState>;
}

/** An admin change that is asked again first, in a dialog, and reported in a toast. */
export function ConfirmActionButton({
  label,
  subject,
  title,
  description,
  confirmLabel,
  isDanger = false,
  action,
}: ConfirmActionButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleConfirm() {
    setError("");
    startTransition(async () => {
      try {
        const result = await action();
        if (result.error) {
          setError(result.error);
          return;
        }
        setIsOpen(false);
        showToast({ message: result.notice ?? "" });
      } catch {
        setError("Chưa gửi được tới máy chủ. Kiểm tra mạng rồi thử lại.");
      }
    });
  }

  return (
    <>
      <Button
        variant={isDanger ? "danger-ghost" : "outline"}
        className="button-compact"
        onClick={() => setIsOpen(true)}
      >
        {label}
        <span className="visually-hidden"> {subject}</span>
      </Button>
      {isOpen && (
        <Dialog title={title} onClose={() => setIsOpen(false)}>
          <div className="dialog-confirm">
            <p className="dialog-subject">{subject}</p>
            <p>{description}</p>
            {error && (
              <p role="alert" className="error-text">
                {error}
              </p>
            )}
            <div className="button-row">
              <Button
                autoFocus
                variant={isDanger ? "danger" : "default"}
                disabled={isPending}
                onClick={handleConfirm}
              >
                {confirmLabel}
              </Button>
              <Button variant="ghost" onClick={() => setIsOpen(false)}>
                Thôi
              </Button>
            </div>
          </div>
        </Dialog>
      )}
    </>
  );
}
