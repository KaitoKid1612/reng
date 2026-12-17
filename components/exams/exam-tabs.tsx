"use client";

import Link from "next/link";
import { useRef } from "react";

import { LinkPending } from "@/components/ui/link-pending";
import { useCurrentInSight } from "@/components/ui/use-current-in-sight";

export interface ExamTab {
  href: string;
  label: string;
  count?: number;
}

interface ExamTabsProps {
  tabs: readonly ExamTab[];
  currentHref: string;
}

/**
 * The classes of "Luyện đề" and the print list. Each tab is a page of its own rather than a part of
 * one (components/ui/page-tabs.tsx): a class's library takes many reads, and only one is looked at.
 */
export function ExamTabs({ tabs, currentHref }: ExamTabsProps) {
  const navRef = useRef<HTMLElement>(null);

  useCurrentInSight(navRef, currentHref);

  return (
    <nav ref={navRef} className="page-tabs-bar" aria-label="Lớp và bản in">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          prefetch={false}
          aria-current={tab.href === currentHref ? "page" : undefined}
        >
          {tab.label}
          {tab.count ? <span className="page-tabs-count"> ({tab.count})</span> : null}
          <LinkPending />
        </Link>
      ))}
    </nav>
  );
}
