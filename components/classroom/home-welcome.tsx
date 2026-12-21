"use client";

import Link from "next/link";
import {
  BookOpenCheck,
  ChartColumn,
  Compass,
  FilePlus2,
  NotebookPen,
  Presentation,
  School,
  ShieldCheck,
  Timer,
} from "lucide-react";
import { useEffect, useState } from "react";

import { listBottomNavItems } from "@/components/bottom-nav";
import {
  forgetHomeAgenda,
  HomeAgenda,
  prefetchHomeAgenda,
  useHomeAgenda,
} from "@/components/classroom/home-agenda";
import { StreakCard } from "@/components/progress/streak-card";
import { TeacherTodayPanel } from "@/components/teach/teacher-today";
import { buttonVariants } from "@/components/ui/button";
import { StudyStamp } from "@/components/ui/study-stamp";
import { useAccountSummary } from "@/components/use-account-summary";
import { hasAccountHint } from "@/lib/account-hint";

import type { HomeData } from "@/components/classroom/home-agenda";
import type { AccountSummary } from "@/components/use-account-summary";
import type { LucideIcon } from "lucide-react";

interface Shortcut {
  href: string;
  title: string;
  description: string;
  Icon: LucideIcon;
}

const LEARNER_SHORTCUTS: readonly Shortcut[] = [
  {
    href: "/classes",
    title: "Lớp của tôi",
    description: "Bài học, bài tập và lịch",
    Icon: School,
  },
  { href: "/mistakes", title: "Sổ lỗi", description: "Làm lại câu đã sai", Icon: NotebookPen },
  { href: "/exams", title: "Luyện đề", description: "Thi thử JLPT có bấm giờ", Icon: Timer },
  {
    href: "/progress",
    title: "Tiến độ",
    description: "Điểm theo tuần, dạng câu hay sai",
    Icon: ChartColumn,
  },
];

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
];

const ADMIN_SHORTCUT: Shortcut = {
  href: "/admin",
  title: "Quản trị",
  description: "Giáo viên, lớp, bài tập và tài khoản",
  Icon: ShieldCheck,
};

const SELF_STUDY_SHORTCUT: Shortcut = {
  href: "/self-study",
  title: "Tự học",
  description: "Kana, kanji, từ vựng, luyện nghe",
  Icon: Compass,
};

function greetingFor(hour: number) {
  if (hour < 11) {
    return "Chào buổi sáng";
  }
  if (hour < 13) {
    return "Chào buổi trưa";
  }
  return hour < 18 ? "Chào buổi chiều" : "Chào buổi tối";
}

const DATE_FORMAT = new Intl.DateTimeFormat("vi-VN", {
  weekday: "long",
  day: "numeric",
  month: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});
const HOUR_FORMAT = new Intl.DateTimeFormat("en-GB", {
  hour: "numeric",
  hourCycle: "h23",
  timeZone: "Asia/Ho_Chi_Minh",
});

interface DayDoneProps {
  hasStudiedToday: boolean;
}

// Someone with a class and nothing left to do: the day is closed with a stamp, not an empty page.
function DayDone({ hasStudiedToday }: DayDoneProps) {
  return (
    <section className="day-done" aria-labelledby="day-done-title">
      <StudyStamp />
      <div>
        <h2 id="day-done-title">
          {hasStudiedToday ? "Xong việc hôm nay rồi" : "Hôm nay không có bài phải nộp"}
        </h2>
        <p>
          {hasStudiedToday
            ? "Mai quay lại nhận dấu tiếp nhé. Còn sức thì làm thêm một lượt ngắn."
            : "Ôn vài thẻ hoặc làm lại câu đã sai để giữ nhịp học."}
        </p>
        <div className="button-row">
          <Link href="/mistakes" className={buttonVariants()}>
            Làm lại câu sai
          </Link>
          <Link href="/self-study" className={buttonVariants({ variant: "outline" })}>
            Tự học
          </Link>
        </div>
      </div>
    </section>
  );
}

function FirstClass() {
  return (
    <section className="day-done" aria-labelledby="first-class-title">
      <div>
        <h2 id="first-class-title">Vào lớp đầu tiên</h2>
        <p>Nhập mã giáo viên gửi. Bài học, bài tập và lịch của lớp sẽ hiện ở trang này.</p>
        <div className="button-row">
          <Link href="/join-class" className={buttonVariants()}>
            Nhập mã lớp
          </Link>
          <Link href="/self-study" className={buttonVariants({ variant: "outline" })}>
            Tự học trước
          </Link>
        </div>
      </div>
    </section>
  );
}

interface HomeDayProps {
  home: HomeData;
}

function HomeDay({ home }: HomeDayProps) {
  if (home.teaching) {
    return (
      <>
        <TeacherTodayPanel today={home.teaching} isOnHome />
        <HomeAgenda agenda={home.agenda} isLead={false} />
      </>
    );
  }
  if (home.agenda?.rows.length) {
    return <HomeAgenda agenda={home.agenda} isLead />;
  }
  // No agenda at all means it could not be read; the shortcuts still lead everywhere.
  if (!home.agenda) {
    return null;
  }
  return home.streak ? <DayDone hasStudiedToday={home.streak.hasStudiedToday} /> : <FirstClass />;
}

interface MemberHomeProps {
  account: AccountSummary;
}

function MemberHome({ account }: MemberHomeProps) {
  // Mounted only in the browser once the account has loaded, so the clock never differs from a
  // server render.
  const [now] = useState(() => new Date());
  const home = useHomeAgenda();
  // On a phone the places already in the bar at the bottom are left out (home.css).
  const inBottomNav = new Set(listBottomNavItems(account).map((item) => item.href));
  const shortcuts = [
    ...(account.isAdmin ? [ADMIN_SHORTCUT] : []),
    ...(account.role === "teacher" ? TEACHER_SHORTCUTS : LEARNER_SHORTCUTS),
    SELF_STUDY_SHORTCUT,
  ];

  return (
    <div className="member-home">
      <div className="member-greeting">
        <h1>
          {greetingFor(Number(HOUR_FORMAT.format(now)))}, {account.name}
        </h1>
        <p className="muted">{DATE_FORMAT.format(now)}</p>
      </div>
      {/* The card and the day keep their room while they load, so nothing below them jumps. */}
      {home === undefined ? (
        <div className="member-card home-loading-card" aria-hidden="true" />
      ) : (
        home.streak && (
          <div className="member-card">
            <StreakCard card={home.streak} />
          </div>
        )
      )}
      <div className="member-day">
        {home === undefined ? (
          <div className="home-loading-day" role="status">
            <span className="visually-hidden">Đang tải việc hôm nay…</span>
          </div>
        ) : (
          <HomeDay home={home} />
        )}
      </div>
      {/* Shown with the day: drawn under a placeholder they would jump up once a short day
          (a teacher's) replaces it. */}
      {home !== undefined && (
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
      )}
    </div>
  );
}

// Signed-in people get their own start page in place of the welcome text for visitors. A browser
// that was signed in before hides the visitor sections from the first paint (lib/account-hint.ts)
// and holds this space with a placeholder until the account answers.
export function HomeWelcome() {
  const account = useAccountSummary();
  // While the account is still unknown, a browser that was signed in here asks for today's plan at
  // once. With the account known the member page mounts straight away and asks for it itself.
  useEffect(() => {
    if (account === undefined && hasAccountHint()) {
      prefetchHomeAgenda();
    }
  }, [account]);
  useEffect(() => {
    if (account === null) {
      forgetHomeAgenda();
    }
  }, [account]);
  if (account === undefined) {
    return (
      <div className="member-home member-home-placeholder" aria-hidden="true">
        <div className="member-greeting" />
        <div className="member-card home-loading-card" />
        <div className="member-day">
          <div className="home-loading-day" />
        </div>
      </div>
    );
  }
  return account ? <MemberHome account={account} /> : null;
}
