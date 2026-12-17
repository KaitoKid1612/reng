"use client";

import { useState, useTransition } from "react";

import { manageAssignmentAction } from "@/app/actions/assignment-management";
import { showToast } from "@/components/ui/toast";

import type { AssignmentAction } from "@/lib/assignment-management";

const OFFLINE = "Chưa gửi được tới máy chủ. Kiểm tra mạng rồi thử lại.";

// A delete can be taken back from the message itself; the trash keeps it after that.
async function undoDelete(assignmentId: string, title: string) {
  try {
    const result = await manageAssignmentAction(assignmentId, title, "restore");
    showToast({ message: result.error ?? result.notice ?? "" });
  } catch {
    showToast({ message: OFFLINE });
  }
}

/** Closes, reopens, deletes or restores one assignment and says the result in a toast. */
export function useAssignmentAction(assignmentId: string, title: string) {
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function run(action: AssignmentAction, onDone?: () => void) {
    setError("");
    startTransition(async () => {
      try {
        const result = await manageAssignmentAction(assignmentId, title, action);
        if (result.error) {
          setError(result.error);
          return;
        }
        onDone?.();
        showToast({
          message: result.notice ?? "",
          action:
            action === "delete"
              ? { label: "Khôi phục", run: () => void undoDelete(assignmentId, title) }
              : undefined,
        });
      } catch {
        setError(OFFLINE);
      }
    });
  }

  return { run, error, isPending };
}
