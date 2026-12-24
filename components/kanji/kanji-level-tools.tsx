import { Grid3x3, Layers, Lightbulb, ListChecks, PenLine, Puzzle, Timer } from "lucide-react";
import Link from "next/link";

import { IconChip } from "@/components/ui/icon-chip";
import { KANJI_LEVEL_LABELS } from "@/lib/jlpt-kanji";

import type { KanjiLevel } from "@/lib/jlpt-kanji";
import type { Tint } from "@/components/ui/icon-chip";
import type { LucideIcon } from "lucide-react";

interface KanjiLevelToolsProps {
  level: KanjiLevel;
}

interface LevelTool {
  href: string;
  label: string;
  icon: LucideIcon;
  tint: Tint;
}

/** Every way to study a level's kanji, one tile each: learning first, then drills and games. */
export function KanjiLevelTools({ level }: KanjiLevelToolsProps) {
  const base = `/jlpt-kanji/${level}`;
  const tools: LevelTool[] = [
    { href: `${base}/cards`, label: "Flashcard", icon: Layers, tint: "indigo" },
    { href: `${base}/practice`, label: "Luyện dạng đề", icon: ListChecks, tint: "indigo" },
    { href: `${base}/challenge`, label: "Thử thách 60 giây", icon: Timer, tint: "bell" },
    { href: `${base}/build`, label: "Ghép chữ từ các bộ", icon: Puzzle, tint: "bell" },
    { href: `${base}/progress`, label: "Hạng thuộc chữ", icon: Grid3x3, tint: "leaf" },
    {
      href: "/jlpt-kanji/han-viet",
      label: "Đoán âm On từ âm Hán Việt",
      icon: Lightbulb,
      tint: "plum",
    },
  ];
  return (
    <nav aria-label={`Cách học kanji ${KANJI_LEVEL_LABELS[level]}`}>
      <ul className="tool-tiles">
        <li>
          <Link href={`${base}/learn`} className="tool-tile" data-main>
            <PenLine size={22} aria-hidden="true" />
            Học chữ mới
          </Link>
        </li>
        {tools.map((tool) => (
          <li key={tool.href}>
            <Link href={tool.href} className="tool-tile">
              <IconChip icon={tool.icon} tint={tool.tint} />
              {tool.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
