import type { ReactNode } from "react";

interface FormSectionProps {
  title: string;
  hint?: string;
  children: ReactNode;
}

/** A part of a long form: what it is about at the left, its fields at the right. */
export function FormSection({ title, hint, children }: FormSectionProps) {
  return (
    <div className="form-section">
      <div className="form-section-head">
        <p className="form-section-title">{title}</p>
        {hint && <p className="small muted">{hint}</p>}
      </div>
      <div>{children}</div>
    </div>
  );
}
