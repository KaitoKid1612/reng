"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";

import { subscribeToToasts } from "@/components/ui/toast";

import type { Toast } from "@/components/ui/toast";

// Long enough to read a sentence; with a way back it stays until there was time to decide.
const PLAIN_MS = 5_000;
const ACTION_MS = 12_000;

/** Shows the newest message of showToast; a newer one replaces it. Rendered once, in the layout. */
export function Toaster() {
  const [toast, setToast] = useState<(Toast & { key: number }) | null>(null);

  useEffect(
    () =>
      subscribeToToasts((next) =>
        setToast((current) => ({ ...next, key: (current?.key ?? 0) + 1 })),
      ),
    [],
  );

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timer = window.setTimeout(
      () => setToast((current) => (current?.key === toast.key ? null : current)),
      toast.action ? ACTION_MS : PLAIN_MS,
    );
    return () => window.clearTimeout(timer);
  }, [toast]);

  // A live region without role="status": pages have a status line of their own, and this one is on
  // every page.
  return (
    <div className="toaster" aria-live="polite" aria-atomic="true">
      {toast && (
        <div key={toast.key} className="toast">
          <p>{toast.message}</p>
          {toast.action && (
            <button
              type="button"
              className="toast-action"
              onClick={() => {
                toast.action?.run();
                setToast(null);
              }}
            >
              {toast.action.label}
            </button>
          )}
          <button
            type="button"
            className="toast-close"
            onClick={() => setToast(null)}
            aria-label="Ẩn thông báo"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
