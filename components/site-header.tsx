"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useAccountSummary } from "@/components/use-account-summary";
import { BottomNav } from "@/components/bottom-nav";
import { BrandMark } from "@/components/brand-mark";
import { JlptCountdown, rememberJlptCountdown } from "@/components/jlpt-countdown";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar } from "@/components/ui/avatar";
import { SELF_STUDY_PATHS, SELF_STUDY_SECTIONS } from "@/lib/self-study";

import type { AccountSummary } from "@/components/use-account-summary";
import type { KeyboardEvent } from "react";

interface NavigationLink {
  href: string;
  label: string;
  // Shown to visitors only; hidden before the account loads in a browser that was signed in.
  isGuestOnly?: boolean;
  // Account areas stay marked on their inner pages, e.g. a class under /teach.
  isSection?: boolean;
  // Pages at other paths that belong to this entry.
  relatedPaths?: readonly string[];
  // Other areas whose every page belongs to this entry, e.g. "/jlpt-kanji/".
  relatedSections?: readonly string[];
}

// Ways in for visitors; signed-in people reach the same pages from their own areas.
const GUEST_LINKS: NavigationLink[] = [
  { href: "/join-class", label: "Vào lớp", isGuestOnly: true },
  { href: "/for-teachers", label: "Cho giáo viên", isGuestOnly: true },
];

// Free practice without an account. Subject tools are listed on /self-study, so the header stays
// the same whichever subjects Reng teaches.
const SELF_STUDY_LINK: NavigationLink = {
  href: "/self-study",
  label: "Tự học",
  relatedPaths: SELF_STUDY_PATHS,
  relatedSections: SELF_STUDY_SECTIONS,
};

const GUIDE_LINK: NavigationLink = { href: "/guide", label: "Hướng dẫn" };
const SIGN_IN_LINK: NavigationLink = { href: "/sign-in", label: "Đăng nhập" };

function listAccountLinks(account: AccountSummary): NavigationLink[] {
  const links: NavigationLink[] = [];
  if (account.isAdmin) {
    links.push({ href: "/admin", label: "Quản trị", isSection: true });
  }
  if (account.role === "teacher") {
    links.push({ href: "/teach", label: "Giảng dạy", isSection: true });
  }
  // A teacher's own classes live under Giảng dạy; this entry is where they study as a learner.
  links.push({
    href: "/classes",
    label: account.role === "teacher" ? "Lớp đang học" : "Lớp của tôi",
    isSection: true,
  });
  if (account.role === "student") {
    links.push({ href: "/review", label: "Ôn tập", relatedPaths: ["/mistakes"] });
    if (!account.isAdmin) {
      links.push({ href: "/progress", label: "Tiến độ" });
    }
  }
  // Every mock exam of the learner's classes, and the exam library of classes they own.
  links.push({ href: "/exams", label: "Luyện đề", isSection: true });
  return links;
}

// Settings, progress and sign-out sit behind one entry, so they are reachable from every page.
const ACCOUNT_LINK: NavigationLink = {
  href: "/settings/account",
  label: "Tài khoản",
  isSection: true,
  relatedPaths: ["/settings/notifications"],
};

// While the account loads the menu matches the server-rendered guest menu, minus sign-in.
function listLinks(account: AccountSummary | null | undefined) {
  if (account) {
    return [...listAccountLinks(account), SELF_STUDY_LINK, GUIDE_LINK];
  }
  const links = [...GUEST_LINKS, SELF_STUDY_LINK, GUIDE_LINK];
  return account === null ? [...links, SIGN_IN_LINK] : links;
}

function isCurrent(link: NavigationLink, pathname: string) {
  if (
    link.relatedPaths?.includes(pathname) ||
    link.relatedSections?.some((section) => pathname.startsWith(section))
  ) {
    return true;
  }
  return link.isSection ? pathname.startsWith(link.href) : pathname === link.href;
}

export function SiteHeader() {
  const pathname = usePathname();
  const account = useAccountSummary();
  const toggleRef = useRef<HTMLButtonElement>(null);
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const isMenuOpen = openPath === pathname;

  // Once the account is known, the JLPT countdown follows it (Japanese classes only).
  useEffect(() => {
    if (account !== undefined) {
      rememberJlptCountdown(Boolean(account?.hasJapaneseClass));
    }
  }, [account]);

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && isMenuOpen) {
      setOpenPath(null);
      toggleRef.current?.focus();
    }
  }

  return (
    <header className="site-header" onKeyDown={handleKeyDown}>
      <div className="header-inner">
        {/* The name starts with the visible text (WCAG 2.5.3), so voice control finds it. */}
        <Link href="/" className="brand" aria-label="Reng Dạy và học online, về trang chủ">
          <BrandMark />
          <span>
            Reng <span className="brand-caption">Dạy và học online</span>
          </span>
        </Link>
        {/* On a phone the menu folds away: visitors keep the way in, and signed-in people have
            their daily pages in the bar at the bottom. */}
        {account === null && (
          <Link
            href={SIGN_IN_LINK.href}
            className="header-shortcut"
            aria-current={isCurrent(SIGN_IN_LINK, pathname) ? "page" : undefined}
          >
            {SIGN_IN_LINK.label}
          </Link>
        )}
        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle"
          aria-expanded={isMenuOpen}
          aria-controls="site-navigation"
          onClick={() => setOpenPath(isMenuOpen ? null : pathname)}
        >
          {isMenuOpen ? "Đóng" : "Menu"}
        </button>
        <nav id="site-navigation" aria-label="Điều hướng chính" data-open={isMenuOpen}>
          {listLinks(account).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isCurrent(link, pathname) ? "page" : undefined}
              data-guest-only={account === undefined && link.isGuestOnly ? "" : undefined}
              onClick={() => setOpenPath(null)}
            >
              {link.label}
            </Link>
          ))}
          {/* The initial alone on a wide screen; the folded phone menu spells the entry out. */}
          {account && (
            <Link
              href={ACCOUNT_LINK.href}
              className="header-account"
              title={account.name}
              aria-current={isCurrent(ACCOUNT_LINK, pathname) ? "page" : undefined}
              onClick={() => setOpenPath(null)}
            >
              <Avatar name={account.name} />
              <span>{ACCOUNT_LINK.label}</span>
            </Link>
          )}
          <ThemeToggle />
        </nav>
      </div>
      <JlptCountdown />
      {account && <BottomNav account={account} pathname={pathname} />}
    </header>
  );
}
