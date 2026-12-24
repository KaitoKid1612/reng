import type { LucideIcon } from "lucide-react";

// The label tints of app/styles/tokens.css; indigo is the page's own soft blue.
export type Tint = "indigo" | "bell" | "leaf" | "plum";

interface IconChipProps {
  icon: LucideIcon;
  tint?: Tint;
}

/** An icon on a small coloured label, as on a school notebook; the words beside it name it. */
export function IconChip({ icon: Icon, tint = "indigo" }: IconChipProps) {
  return (
    <span className="icon-chip" data-tint={tint} aria-hidden="true">
      <Icon size={20} />
    </span>
  );
}
