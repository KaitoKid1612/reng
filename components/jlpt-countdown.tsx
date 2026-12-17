"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

import {
  HIDDEN_KEY,
  isJlptCountdownPage,
  JLPT_ATTRIBUTE,
  SHOWN_KEY,
} from "@/lib/jlpt-countdown-hint";
import { describeJlptCountdown, findNextJlptSession, splitTimeLeft } from "@/lib/jlpt-sessions";
import { formatStudyDay, studyDayStart, toStudyDay } from "@/lib/study-days";

const CHANGE_EVENT = "reng-jlpt-countdown-change";
const MINUTE_MS = 60 * 1000;

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, MINUTE_MS);
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}

function readHiddenSession() {
  try {
    return localStorage.getItem(HIDDEN_KEY) ?? "";
  } catch {
    return "";
  }
}

function readShown() {
  try {
    return localStorage.getItem(SHOWN_KEY) === "1";
  } catch {
    return false;
  }
}

function readNotShown() {
  return false;
}

/** The header calls this once it knows the account: only Japanese classes prepare for JLPT. */
export function rememberJlptCountdown(isShown: boolean) {
  if (readShown() === isShown) {
    return;
  }
  try {
    if (isShown) {
      localStorage.setItem(SHOWN_KEY, "1");
    } else {
      localStorage.removeItem(SHOWN_KEY);
    }
  } catch {
    // Without storage the bar stays as it was.
    return;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

// The day, not the instant, so the bar re-renders only when the date in Vietnam changes.
function readToday() {
  return toStudyDay(new Date());
}

function readNothing() {
  return null;
}

function subscribeSecond(onChange: () => void) {
  const timer = window.setInterval(onChange, 1000);
  return () => window.clearInterval(timer);
}

function readSecond() {
  return Math.floor(Date.now() / 1000);
}

function pad(value: number) {
  return String(value).padStart(2, "0");
}

// Counts to the start of the test day in Vietnam. Only this part renders every second.
function CountdownClock({ date }: { date: string }) {
  const second = useSyncExternalStore(subscribeSecond, readSecond, readNothing);
  const left = splitTimeLeft(studyDayStart(date) - (second ?? 0) * 1000);
  return (
    <span className="jlpt-clock" aria-hidden="true">
      <span className="jlpt-clock-part">
        <b>{left.days}</b> ngày
      </span>
      <span className="jlpt-clock-time">
        <b>{pad(left.hours)}</b>:<b>{pad(left.minutes)}</b>:<b>{pad(left.seconds)}</b>
      </span>
    </span>
  );
}

/**
 * A clock to the next JLPT, under the header for people with a Japanese class; guests and Chinese
 * classes do not see it, nor does an assignment page, where a second clock would pull the eye from
 * the questions. The server cannot know the visitor's day when the page is cached, so the browser
 * fills it in.
 */
export function JlptCountdown() {
  const isCountdownPage = isJlptCountdownPage(usePathname());
  const today = useSyncExternalStore(subscribe, readToday, readNothing);
  const hiddenSession = useSyncExternalStore(subscribe, readHiddenSession, readNothing);
  const isShown = useSyncExternalStore(subscribe, readShown, readNotShown);
  const noon = today && isShown && isCountdownPage ? new Date(`${today}T12:00:00+07:00`) : null;
  const next = noon ? findNextJlptSession(noon) : null;
  const session = next && hiddenSession !== next.date ? next : null;
  const isVisible = session !== null;

  // Takes over the room the head script kept for the bar before the first paint.
  useEffect(() => {
    document.documentElement.toggleAttribute(JLPT_ATTRIBUTE, isVisible);
  }, [isVisible]);

  if (!session || !noon) {
    return <div className="jlpt-countdown-room" />;
  }

  const hide = () => {
    try {
      localStorage.setItem(HIDDEN_KEY, session.date);
    } catch {
      // Without storage the bar cannot stay hidden.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };
  const description = describeJlptCountdown(noon) ?? "";

  return (
    <div className="jlpt-countdown">
      {/* The ticking figures are for the eye; a screen reader gets the whole sentence once. */}
      <p title={description}>
        <span className="visually-hidden">{description}</span>
        {session.daysLeft === 0 ? (
          <strong aria-hidden="true">Hôm nay thi JLPT</strong>
        ) : (
          <>
            {/* An expected date shows its month only, until the date is published. */}
            <strong aria-hidden="true">
              JLPT {formatStudyDay(session.date).slice(session.isConfirmed ? 0 : 3)}
            </strong>
            <CountdownClock date={session.date} />
          </>
        )}
      </p>
      <button type="button" onClick={hide} aria-label="Ẩn đồng hồ JLPT tới kỳ sau">
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
