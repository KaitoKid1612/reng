"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useHash, useHashHolder } from "@/components/ui/url-hash";

import type { ReactNode } from "react";

export interface SwitcherGroup {
  id: string;
  title: string;
  count: number;
  href: string;
}

interface GroupSwitcherProps {
  // Name of the chip row for screen readers, e.g. "Chủ đề".
  label: string;
  // Word for the counted items, e.g. "từ" or "chữ", and for a group, e.g. "Chủ đề" or "Nhóm".
  unit: string;
  groupWord: string;
  groups: readonly SwitcherGroup[];
  activeId: string;
  // On the list's first page: old one-page anchors (#<group>, #<card>) and the page now holding
  // each, so a link shared before the split still opens the right group.
  legacyTargets?: Readonly<Record<string, string>>;
  // The active group's section.
  children: ReactNode;
}

/**
 * Long self-study lists (388 N4 words, 105 N5 kanji) are one page per group: the chips link to
 * the groups, and the last line to the next group. A link to one card (#vocab-…, #kanji-…) opens
 * the list page holding it and brings the card into view.
 */
export function GroupSwitcher({
  label,
  unit,
  groupWord,
  groups,
  activeId,
  legacyTargets,
  children,
}: GroupSwitcherProps) {
  const router = useRouter();
  const hash = useHash();
  const index = groups.findIndex((group) => group.id === activeId);
  const next = index >= 0 ? groups[index + 1] : undefined;
  const legacyTarget = hash ? legacyTargets?.[hash] : undefined;

  useEffect(() => {
    if (legacyTarget) {
      router.replace(legacyTarget);
    }
  }, [legacyTarget, router]);

  // A card on a later page of its list is hidden on the first render, before the list reads the
  // address; once the list shows its page (the card's holder is found), bring the card into view.
  const linkedCard = useHashHolder("data-paged-item");
  useEffect(() => {
    if (linkedCard && !legacyTarget) {
      document.getElementById(hash)?.scrollIntoView({ block: "center" });
    }
  }, [hash, linkedCard, legacyTarget]);

  // On a phone the chips are one sideways-scrolling row; keep the chosen one in sight without
  // moving the page up or down.
  useEffect(() => {
    const row = document.querySelector("#group-switcher-top ul");
    const chip = row?.querySelector("[aria-current]");
    if (!row || !chip || row.scrollWidth <= row.clientWidth) {
      return;
    }
    const rowBox = row.getBoundingClientRect();
    const chipBox = chip.getBoundingClientRect();
    row.scrollLeft += chipBox.left - rowBox.left - (rowBox.width - chipBox.width) / 2;
  }, [activeId]);

  // Another group opens with the chips at the top of the screen and its first cards below them,
  // not at the top of the page or wherever the reader had scrolled.
  function showChips() {
    document.getElementById("group-switcher-top")?.scrollIntoView({ block: "start" });
  }

  return (
    <>
      <nav className="kanji-group-nav" aria-label={label} id="group-switcher-top">
        <ul>
          {groups.map((group) => (
            <li key={group.id}>
              <Link
                href={group.href}
                scroll={false}
                onClick={showChips}
                aria-current={group.id === activeId ? "page" : undefined}
              >
                <span>{group.title}</span> <span className="kanji-count">({group.count})</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="group-switcher-panel">{children}</div>
      {next && (
        <p className="group-switcher-next">
          <Link href={next.href} scroll={false} onClick={showChips}>
            {`${groupWord} tiếp theo: ${next.title} (${next.count} ${unit})`}
          </Link>
        </p>
      )}
    </>
  );
}
