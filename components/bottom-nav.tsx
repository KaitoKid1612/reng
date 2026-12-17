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

const LEARNER_ITEMS: readonly BottomNavItem[] = [
  TODAY,
  { href: "/classes", label: "Lớp", Icon: School, relatedPaths: ["/assignments"] },
  { href: "/review", label: "Ôn tập", Icon: RotateCcw, relatedPaths: ["/mistakes"] },
  { href: "/progress", label: "Tiến độ", Icon: ChartColumn },
  SELF_STUDY,
];

const TEACHER_ITEMS: readonly BottomNavItem[] = [
  TODAY,
  { href: "/teach", label: "Giảng dạy", Icon: Presentation },
  { href: "/classes", label: "Lớp học", Icon: School, relatedPaths: ["/assignments"] },
  SELF_STUDY,
  { href: "/settings/account", label: "Tài khoản", Icon: CircleUser, relatedPaths: ["/settings"] },
];

// Places with one job at a time and their own controls at the bottom edge: an attempt, a slide
// show, a live quiz, a practice session, the lesson editor and printed papers.
const FOCUSED_PAGES: readonly RegExp[] = [
  /^\/assignments\/[^/]+$/,
  /\/(presenter|slide|practice|learn|cards|challenge|build)$/,
  /^\/live\//,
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
  const items = account.role === "teacher" ? TEACHER_ITEMS : LEARNER_ITEMS;
  return (
    <nav className="bottom-nav" aria-label="Điều hướng nhanh">
      {items.map((item) => (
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
