"use client";

import { useActionState, useId } from "react";

import { ActionFeedback } from "@/components/teach/action-feedback";
import { Button } from "@/components/ui/button";

import type { AdminActionState } from "@/app/actions/admin";

interface RenameFormProps {
  label: string;
  name: string;
  maxLength: number;
  /** What the action needs besides the name, as hidden fields. */
  fields: Record<string, string>;
  action: (state: AdminActionState, formData: FormData) => Promise<AdminActionState>;
}

export function RenameForm({ label, name, maxLength, fields, action }: RenameFormProps) {
  const [state, formAction, isPending] = useActionState(action, {});
  const id = useId();
  return (
    <form action={formAction} className="rename-form">
      {Object.entries(fields).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <div className="field">
        <label htmlFor={id}>{label}</label>
        {/* Keyed by the saved name, so a save elsewhere on the page shows here too. */}
        <input key={name} id={id} name="name" defaultValue={name} maxLength={maxLength} required />
      </div>
      <Button type="submit" variant="outline" disabled={isPending}>
        Lưu tên
      </Button>
      <ActionFeedback state={state} />
    </form>
  );
}
