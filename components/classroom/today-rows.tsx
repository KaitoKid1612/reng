import Link from "next/link";
import { BookOpen, GraduationCap, NotebookPen, RotateCcw, Video } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { LinkPending } from "@/components/ui/link-pending";

import type { TodayRow } from "@/lib/learner-today";

// By the start of the row's key: what the first task looks like at a glance.
const KIND_ICONS = [
  { prefix: "session", Icon: Video },
  { prefix: "assignment", Icon: NotebookPen },
  { prefix: "lesson", Icon: BookOpen },
  { prefix: "review", Icon: RotateCcw },
] as const;

interface TodayRowsProps {
  rows: readonly TodayRow[];
  emphasizeFirstAction?: boolean;
}

interface FirstTaskIconProps {
  row: TodayRow;
}

function FirstTaskIcon({ row }: FirstTaskIconProps) {
  const Icon = KIND_ICONS.find(({ prefix }) => row.key.startsWith(prefix))?.Icon ?? GraduationCap;
  return (
    <span className="today-first-icon" aria-hidden="true">
      <Icon size={40} strokeWidth={1.5} />
    </span>
  );
}

// The first thing to do today is a panel of its own with the page's main button; everything else
// is a quiet line below it.
export function TodayRows({ rows, emphasizeFirstAction = false }: TodayRowsProps) {
  const primaryKey = rows.find((row) => row.isAction)?.key;
  return (
    <ul className="item-list">
      {rows.map((row) => {
        const isFirst = emphasizeFirstAction && row.key === primaryKey;
        const buttonClass = buttonVariants({
          variant: row.key === primaryKey ? "default" : "outline",
        });
        return (
          <li key={row.key} className={isFirst ? "today-first-action" : undefined}>
            {isFirst && <FirstTaskIcon row={row} />}
            <div>
              <p className="today-kind">{row.kind}</p>
              <h3>
                <Link href={row.href}>{row.title}</Link>
              </h3>
              <p className="item-meta">{row.meta}</p>
            </div>
            {row.isExternal && row.actionHref ? (
              <a
                href={row.actionHref}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClass}
              >
                {row.action}
              </a>
            ) : (
              <Link href={row.actionHref ?? row.href} className={buttonClass}>
                {row.action}
                <LinkPending />
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
