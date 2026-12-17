"use client";

import Link from "next/link";
import {
  ChartColumn,
  CircleUser,
  Compass,
  House,
  Presentation,
  RotateCcw,
  School,
  ShieldCheck,
} from "lucide-react";

import { SELF_STUDY_PATHS } from "@/lib/self-study";

import type { AccountSummary } from "@/components/use-account-summary";
import type { LucideIcon } from "lucide-react";

interface BottomNavItem {
  href: string;
  label: string;
  Icon: LucideIcon;
  relatedPaths?: readonly string[];
}

const TODAY: BottomNavItem = { href: "/", label: "Hôm nay", Icon: House };
const SELF_STUDY: BottomNavItem = {
  href: "/self-study",
  label: "Tự học",
  Icon: Compass,
  relatedPaths: SELF_STUDY_PATHS,
};

const ADMIN: BottomNavItem = { href: "/admin", label: "Quản trị", Icon: ShieldCheck };

/** Five places at most: what does not fit stays in the menu and among the home page's links. */
export function listBottomNavItems(account: AccountSummary): readonly BottomNavItem[] {
  if (account.role === "teacher") {
    return [
      TODAY,
      ...(account.isAdmin ? [ADMIN] : []),
      { href: "/teach", label: "Giảng dạy", Icon: Presentation },
      // A teacher's own classes are under Giảng dạy; these are the ones they study in.
      { href: "/classes", label: "Đang học", Icon: School, relatedPaths: ["/assignments"] },
      ...(account.isAdmin ? [] : [SELF_STUDY]),
      {
        href: "/settings/account",
        label: "Tài khoản",
        Icon: CircleUser,
        relatedPaths: ["/settings"],
      },
    ];
  }
  return [
    TODAY,
    ...(account.isAdmin ? [ADMIN] : []),
    { href: "/classes", label: "Lớp", Icon: School, relatedPaths: ["/assignments"] },
    { href: "/review", label: "Ôn tập", Icon: RotateCcw, relatedPaths: ["/mistakes"] },
    ...(account.isAdmin ? [] : [{ href: "/progress", label: "Tiến độ", Icon: ChartColumn }]),
    SELF_STUDY,
  ];
}

// Places with one job at a time and their own controls at the bottom edge: an attempt, a slide
// show, a live quiz, a practice session, a deck of cards, the lesson editor and printed papers.
const FOCUSED_PAGES: readonly RegExp[] = [
  /^\/assignments\/[^/]+$/,
  /\/(presenter|slide|practice|learn|cards|challenge|build)$/,
  /^\/(live|vocabulary|kanji|listening)\//,
  /^\/exams\/print\//,
  /^\/teach\/lessons\//,
];

function isCurrent({ href, relatedPaths = [] }: BottomNavItem, pathname: string) {
  if (href === "/") {
    return pathname === "/";
  }
  return [href, ...relatedPaths].some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

interface BottomNavProps {
  account: AccountSummary;
  pathname: string;
}

/** The phone's way between the daily pages, in reach of the thumb. Hidden on wider screens. */
export function BottomNav({ account, pathname }: BottomNavProps) {
  if (FOCUSED_PAGES.some((pattern) => pattern.test(pathname))) {
    return null;
  }
  return (
    <nav className="bottom-nav" aria-label="Điều hướng nhanh">
      {listBottomNavItems(account).map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isCurrent(item, pathname) ? "page" : undefined}
        >
          <item.Icon size={22} aria-hidden="true" />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
