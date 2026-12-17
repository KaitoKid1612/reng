"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";

import { showHash, useHash, useHashHolder } from "@/components/ui/url-hash";

import type { MouseEvent, ReactNode } from "react";

export interface PageTab {
  // Goes in the address (#<id>), so it must not be the id of an element on the page.
  id: string;
  label: string;
  count?: number;
}

interface PageTabsProps {
  // Name of the bar for screen readers, e.g. "Các phần của trang lớp".
  label: string;
  tabs: readonly PageTab[];
  // The tab shown when the address names none; the first one unless given.
  startTab?: string;
  // One <PageTabPanel> per tab.
  children: ReactNode;
}

const ActiveTabContext = createContext<string | undefined>(undefined);

/**
 * A page with several jobs shows one at a time instead of one long column. The bar stays at the top
 * of the window, and the address keeps the choice. Every part is in the page from the start, so a
 * half-filled form survives a change of tab and a link to a heading (#class-schedule) opens the tab
 * that holds it. The first tab shows before the script runs.
 */
export function PageTabs({ label, tabs, startTab, children }: PageTabsProps) {
  const navRef = useRef<HTMLElement>(null);
  const hash = useHash();
  const holder = useHashHolder("data-page-tab");
  // Kept from the first paint: saving a form may change the page's suggestion, not the open tab.
  const [start] = useState(startTab ?? tabs[0]?.id);
  const isTab = (id: string) => tabs.some((tab) => tab.id === id);
  const named = isTab(hash);
  const active = [hash, holder].find(isTab) ?? start;

  // The browser looked for the target while its tab was hidden, so bring it into view now. A
  // folded block that is the target, or holds it, opens too.
  useEffect(() => {
    if (named || !holder) {
      return;
    }
    const target = document.getElementById(hash);
    for (
      let block = target?.closest("details");
      block;
      block = block.parentElement?.closest("details")
    ) {
      block.open = true;
    }
    target?.scrollIntoView({ block: "start" });
  }, [hash, holder, named]);

  // On a narrow screen the bar scrolls sideways; keep the chosen tab in sight.
  useEffect(() => {
    const nav = navRef.current;
    const link = nav?.querySelector<HTMLElement>("[aria-current]");
    if (nav && link && nav.scrollWidth > nav.clientWidth) {
      nav.scrollLeft = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
    }
  }, [active]);

  function handleClick(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    showHash(id);
    // From far down a long tab, the next one starts at its top.
    const bar = navRef.current?.parentElement;
    if (bar && bar.getBoundingClientRect().top < 0) {
      bar.scrollIntoView({ block: "start" });
    }
  }

  return (
    <div className="page-tabs">
      <nav ref={navRef} className="page-tabs-bar" aria-label={label}>
        {tabs.map((tab) => (
          <a
            key={tab.id}
            href={`#${tab.id}`}
            aria-current={tab.id === active ? "true" : undefined}
            onClick={(event) => handleClick(event, tab.id)}
          >
            {tab.label}
            {tab.count !== undefined && <span className="page-tabs-count"> ({tab.count})</span>}
          </a>
        ))}
      </nav>
      <ActiveTabContext value={active}>{children}</ActiveTabContext>
    </div>
  );
}

interface PageTabPanelProps {
  // The id of the tab that shows this block.
  id: string;
  children: ReactNode;
}

export function PageTabPanel({ id, children }: PageTabPanelProps) {
  return (
    <div
      className="page-tabs-panel"
      data-page-tab={id}
      hidden={useContext(ActiveTabContext) !== id}
    >
      {children}
    </div>
  );
}
