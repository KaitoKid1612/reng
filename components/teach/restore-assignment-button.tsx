"use client";

import { RotateCcw } from "lucide-react";

import { useAssignmentAction } from "@/components/teach/use-assignment-action";
import { Button } from "@/components/ui/button";

interface RestoreAssignmentButtonProps {
  assignmentId: string;
  title: string;
}

export function RestoreAssignmentButton({ assignmentId, title }: RestoreAssignmentButtonProps) {
  const { run, error, isPending } = useAssignmentAction(assignmentId, title);
  return (
    <>
      <Button
        variant="outline"
        className="button-compact"
        disabled={isPending}
        onClick={() => run("restore")}
      >
        <RotateCcw size={16} aria-hidden="true" />
        Khôi phục<span className="visually-hidden"> {title}</span>
      </Button>
      {error && (
        <p role="alert" className="error-text">
          {error}
        </p>
      )}
    </>
  );
}
