import { IconChip } from "@/components/ui/icon-chip";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type { Tint } from "@/components/ui/icon-chip";

interface StatTileProps {
  icon: LucideIcon;
  tint: Tint;
  value: number | string;
  label: string;
  // Lines of detail under the label (.stat-tile-detail).
  children?: ReactNode;
}

/** One figure of a page with its icon, in a row of .stat-tiles. */
export function StatTile({ icon, tint, value, label, children }: StatTileProps) {
  return (
    <div className="stat-tile" data-with-icon>
      <IconChip icon={icon} tint={tint} />
      <div>
        <strong>{value}</strong>
        <span>{label}</span>
        {children}
      </div>
    </div>
  );
}
