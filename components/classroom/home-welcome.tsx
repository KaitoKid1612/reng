"use client";

import { CloudSun, MoonStar, Sun, Sunrise } from "lucide-react";
import { useEffect, useState } from "react";

import {
  forgetHomeAgenda,
  prefetchHomeAgenda,
  useHomeAgenda,
} from "@/components/classroom/home-agenda";
import { HomeDay } from "@/components/classroom/home-day";
import { HomeExplore, HomeTryNow } from "@/components/classroom/home-explore";
import { LearnerSide, TeacherShortcuts } from "@/components/classroom/home-side";
import { HomeUnread } from "@/components/classroom/home-unread";
import { DailyGoalLink, DailyGoalLinkRoom } from "@/components/progress/daily-goal";
import { StreakCard } from "@/components/progress/streak-card";
import {
  retryAccountSummary,
  useAccountSummary,
  useAccountUnread,
} from "@/components/use-account-summary";
import { hasAccountHint } from "@/lib/account-hint";
import { givenName } from "@/lib/given-name";

import type { AccountSummary } from "@/components/use-account-summary";
import type { LucideIcon } from "lucide-react";

interface Greeting {
  text: string;
  Icon: LucideIcon;
}

function greetingFor(hour: number): Greeting {
  if (hour < 11) {
    return { text: "Chào buổi sáng", Icon: Sunrise };
  }
  if (hour < 13) {
    return { text: "Chào buổi trưa", Icon: Sun };
  }
  return hour < 18
    ? { text: "Chào buổi chiều", Icon: CloudSun }
    : { text: "Chào buổi tối", Icon: MoonStar };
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

interface MemberHomeProps {
  account: AccountSummary;
}

function MemberHome({ account }: MemberHomeProps) {
  // Mounted only in the browser once the account has loaded, so the clock never differs from a
  // server render.
  const [now] = useState(() => new Date());
  const { home, retry } = useHomeAgenda();
  const greeting = greetingFor(Number(HOUR_FORMAT.format(now)));
  const isTeacher = account.role === "teacher";

  return (
    <div className="member-home">
      <div className="member-greeting">
        <div>
          <h1>
            {greeting.text}, {givenName(account.name)}
          </h1>
          <p className="muted">
            <greeting.Icon size={20} aria-hidden="true" />
            <span>{DATE_FORMAT.format(now)}</span>
          </p>
        </div>
        {!isTeacher && home === undefined && <DailyGoalLinkRoom />}
        {!isTeacher && home?.answeredToday !== undefined && (
          <DailyGoalLink answeredToday={home.answeredToday} />
        )}
      </div>
      {/* The day and the cards keep their room while they load, so nothing below them jumps. What
          follows the day is shown with it: under a placeholder it would jump up once a short day
          (a teacher's) replaces it. */}
      {home === undefined ? (
        <>
          <div className="member-day">
            <div className="home-loading-day" role="status">
              <span className="visually-hidden">Đang tải việc hôm nay…</span>
            </div>
          </div>
          <div className="member-side" aria-hidden="true">
            <div className="home-loading-card" />
          </div>
        </>
      ) : (
        <>
          <div className="member-day">
            <HomeDay home={home} isTeacher={isTeacher} onRetry={retry} />
          </div>
          <div className="member-side">
            {isTeacher ? (
              <>
                {home.streak && <StreakCard card={home.streak} />}
                <TeacherShortcuts account={account} />
              </>
            ) : (
              <LearnerSide home={home} />
            )}
          </div>
          {!isTeacher &&
            (home.hasClass === false ? (
              <HomeTryNow />
            ) : (
              <HomeExplore kanjiLevel={home.kanjiLevel === undefined ? "n5" : home.kanjiLevel} />
            ))}
        </>
      )}
    </div>
  );
}

// Signed-in people get their own start page in place of the welcome text for visitors. A browser
// that was signed in before hides the visitor sections from the first paint (lib/account-hint.ts)
// and holds this space with a placeholder until the account answers.
export function HomeWelcome() {
  const account = useAccountSummary();
  const isUnread = useAccountUnread();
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
  if (isUnread) {
    return (
      <div className="member-home">
        <HomeUnread
          title="Chưa kết nối được"
          text="Reng chưa mở được trang của bạn. Kiểm tra mạng rồi thử lại nhé."
          headingLevel="h1"
          onRetry={retryAccountSummary}
        />
      </div>
    );
  }
  if (account === undefined) {
    return (
      <div className="member-home member-home-placeholder" aria-hidden="true">
        <div className="member-greeting" />
        <div className="member-day">
          <div className="home-loading-day" />
        </div>
        <div className="member-side">
          <div className="home-loading-card" />
        </div>
      </div>
    );
  }
  return account ? <MemberHome account={account} /> : null;
}
