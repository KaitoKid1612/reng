"use client";

import { useCallback, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";

import { addWholeTestAction, openLibraryExamAction, reopenExamAction } from "@/app/actions/exams";
import { Button } from "@/components/ui/button";

import type { ReactNode } from "react";

interface SubmitButtonProps {
  label: string;
  pendingLabel: string;
  variant: "outline" | "ghost";
  onIdle: () => void;
}

function SubmitButton({ label, pendingLabel, variant, onIdle }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  useEffect(() => {
    if (!pending) {
      onIdle();
    }
  }, [pending, onIdle]);
  return (
    <Button type="submit" variant={variant} disabled={pending}>
      {pending ? pendingLabel : label}
    </Button>
  );
}

interface OnceFormProps {
  action: (formData: FormData) => Promise<void>;
  label: string;
  pendingLabel?: string;
  variant?: "outline" | "ghost";
  className?: string;
  children: ReactNode;
}

/**
 * Each submit opens one more exam, so a double click must not send twice: the second submit
 * arrives before the disabled button renders, hence the ref.
 */
function OnceForm({
  action,
  label,
  pendingLabel = "Đang mở…",
  variant = "outline",
  className,
  children,
}: OnceFormProps) {
  const submitting = useRef(false);
  const release = useCallback(() => {
    submitting.current = false;
  }, []);
  return (
    <form
      action={action}
      className={className}
      onSubmit={(event) => {
        if (submitting.current) {
          event.preventDefault();
          return;
        }
        submitting.current = true;
      }}
    >
      {children}
      <SubmitButton label={label} pendingLabel={pendingLabel} variant={variant} onIdle={release} />
    </form>
  );
}

interface OpenExamFormProps {
  classId: string;
  lessonId: string;
  // A fixed Reng exam (reng-n5-1…); without it the lesson's official test or next bank exam.
  examSetId?: string;
}

/** "Mở đề này" in the exam library. */
export function OpenExamForm({ classId, lessonId, examSetId }: OpenExamFormProps) {
  return (
    <OnceForm action={openLibraryExamAction} label="Mở đề này">
      <input type="hidden" name="classId" value={classId} />
      <input type="hidden" name="lessonId" value={lessonId} />
      {examSetId && <input type="hidden" name="examSetId" value={examSetId} />}
    </OnceForm>
  );
}

/** "Mở lại" beside an exam the class already had: the same questions once more. */
export function ReopenExamForm({
  assignmentId,
  label = "Mở lại",
}: {
  assignmentId: string;
  // On the exam's own page the owner reads it as taking the exam again: a full-size button.
  label?: string;
}) {
  const isInline = label === "Mở lại";
  return (
    <OnceForm
      action={reopenExamAction}
      label={label}
      variant={isInline ? "ghost" : "outline"}
      className={isInline ? "exam-row-reopen" : undefined}
    >
      <input type="hidden" name="assignmentId" value={assignmentId} />
    </OnceForm>
  );
}

/** "Thêm vào thư viện" beside a whole test that ships with Reng and the class has not added. */
export function AddWholeTestForm({ classId, setId }: { classId: string; setId: string }) {
  return (
    <OnceForm action={addWholeTestAction} label="Thêm vào thư viện" pendingLabel="Đang thêm…">
      <input type="hidden" name="classId" value={classId} />
      <input type="hidden" name="setId" value={setId} />
    </OnceForm>
  );
}
