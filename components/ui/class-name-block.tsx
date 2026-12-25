import { School } from "lucide-react";

import { IconChip } from "@/components/ui/icon-chip";
import { tintOf } from "@/lib/name-tint";

import type { ReactNode } from "react";

interface ClassNameBlockProps {
  name: string;
  children: ReactNode;
}

/** The left part of a class row: an icon in a tint that stays the class's own, then its facts. */
export function ClassNameBlock({ name, children }: ClassNameBlockProps) {
  return (
    <div className="row-name row-link">
      <IconChip icon={School} tint={tintOf(name)} />
      <div>{children}</div>
    </div>
  );
}
