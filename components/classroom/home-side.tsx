"use client";

import { BookOpenCheck, Compass, FilePlus2, Presentation, ShieldCheck, Timer } from "lucide-react";
import Link from "next/link";

import { listBottomNavItems } from "@/components/bottom-nav";
import { DailyKanjiCard } from "@/components/kanji/daily-kanji-card";
import { DailyGoal } from "@/components/progress/daily-goal";
import { StreakCard } from "@/components/progress/streak-card";

import type { AccountSummary } from "@/components/use-account-summary";
import type { HomeData } from "@/lib/home-data";
import type { LucideIcon } from "lucide-react";

interface Shortcut {
  href: string;
  title: string;
  description: string;
  Icon: LucideIcon;
}

const TEACHER_SHORTCUTS: readonly Shortcut[] = [
  {
    href: "/teach",
    title: "Giảng dạy",
    description: "Lớp đang dạy và bài đã giao",
    Icon: Presentation,
  },
  {
    href: "/teach/lessons/new",
    title: "Soạn bài mới",
    description: "Từ vựng, mẫu câu và slide",
    Icon: FilePlus2,
  },
  { href: "/exams", title: "Luyện đề", description: "Đề JLPT cho lớp và cho bạn", Icon: Timer },
  {
    href: "/classes",
    title: "Lớp đang học",
    description: "Lớp bạn là học viên",
    Icon: BookOpenCheck,
  },
  {
    href: "/self-study",
    title: "Tự học",
    description: "Kana, kanji, từ vựng, luyện nghe",
    Icon: Compass,
  },
];

const ADMIN_SHORTCUT: Shortcut = {
  href: "/admin",
  title: "Quản trị",
  description: "Giáo viên, lớp, bài tập và tài khoản",
  Icon: ShieldCheck,
};

interface TeacherShortcutsProps {
  account: AccountSummary;
}

/** A teacher's other places. On a phone those in the bar at the bottom are left out (home.css). */
export function TeacherShortcuts({ account }: TeacherShortcutsProps) {
  const inBottomNav = new Set(listBottomNavItems(account).map((item) => item.href));
  const shortcuts = [...(account.isAdmin ? [ADMIN_SHORTCUT] : []), ...TEACHER_SHORTCUTS];
  return (
    <nav className="member-shortcuts" aria-labelledby="shortcuts-title">
      <h2 id="shortcuts-title">Đi tới</h2>
      <ul>
        {shortcuts.map(({ href, title, description, Icon }) => (
          <li key={href} data-in-bottom-nav={inBottomNav.has(href) ? "" : undefined}>
            <Icon size={20} aria-hidden="true" />
            <div>
              <Link href={href}>{title}</Link>
              <p>{description}</p>
            </div>
          </li>
        ))}
      </ul>
    </nav>
  );
}

interface LearnerSideProps {
  home: HomeData;
}

/** The learner's day in numbers and a kanji to take along: goal, week of stamps, "Chữ hôm nay". */
export function LearnerSide({ home }: LearnerSideProps) {
  const goal =
    home.answeredToday === undefined ? null : <DailyGoal answeredToday={home.answeredToday} />;
  // Stamps come from class work and reviews, so they wait for the first class.
  const card = home.hasClass || home.streak?.days ? home.streak : null;
  return (
    <>
      {card ? (
        <StreakCard card={card} goal={goal} />
      ) : (
        goal && <div className="streak-card">{goal}</div>
      )}
      {/* A learner of Chinese only has no kanji level. */}
      {(home.kanjiLevel || !home.hasClass) && (
        <DailyKanjiCard defaultLevel={home.kanjiLevel ?? undefined} />
      )}
    </>
  );
}
