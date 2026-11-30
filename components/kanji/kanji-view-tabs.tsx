import Link from "next/link";

import type { KanjiLevel } from "@/lib/jlpt-kanji";

interface KanjiViewTabsProps {
  level: KanjiLevel;
  current: "topic" | "radical";
}

// The same kanji of a level, two ways in: by topic (with their words) or by radical (bộ thủ).
export function KanjiViewTabs({ level, current }: KanjiViewTabsProps) {
  const tabs = [
    { id: "topic", href: `/jlpt-kanji/${level}`, label: "Theo chủ đề" },
    { id: "radical", href: `/jlpt-kanji/${level}/radicals`, label: "Theo bộ" },
  ] as const;
  return (
    <nav className="kanji-view-tabs" aria-label="Cách xếp chữ">
      {tabs.map((tab) => (
        <Link key={tab.id} href={tab.href} aria-current={tab.id === current ? "page" : undefined}>
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}
