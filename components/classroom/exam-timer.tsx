"use client";

import { Pause } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { formatExamClock } from "@/lib/jlpt";

import type { ExamSectionWindow } from "@/lib/exam-sections";

interface ExamTimerProps {
  /** When the page hands the attempt in, on the server's clock. */
  handInAt: string;
  /** The server's clock minus the device's, so a device clock that is off moves nothing. */
  clockOffset: number;
  /** The open section of an exam taken section by section; null for a single clock. */
  section?: { window: ExamSectionWindow; index: number; count: number } | null;
  /** The open section's time ran out (not called for the last one: the attempt is handed in). */
  onSectionEnd?: (now: number) => void;
  onAutoSubmit: () => void;
  /** "Tạm dừng": stops the exam's clock where it is; the button sits with the clock it stops. */
  onPause?: () => void;
  /** The pause is being saved: the button waits. */
  isPausing?: boolean;
  /** A hand-in is under way or the page is locked: pausing is not offered. */
  isPauseDisabled?: boolean;
}

const URGENT_MS = 5 * 60 * 1000;

// Always shown during a timed mock exam. The server accepts the hand-in for one more minute, so a
// page that was loading or in a background tab still gets the saved and unsaved answers in. An
// exam taken section by section counts down the open section; its end moves the exam on.
export function ExamTimer({
  handInAt,
  clockOffset,
  section = null,
  onSectionEnd,
  onAutoSubmit,
  onPause,
  isPausing = false,
  isPauseDisabled = false,
}: ExamTimerProps) {
  const [now, setNow] = useState(() => Date.now() + clockOffset);
  const hasSubmittedRef = useRef(false);
  const endedSectionRef = useRef(-1);
  const left = Date.parse(handInAt) - now;
  const sectionLeft = section ? Math.min(Date.parse(section.window.endsAt) - now, left) : left;
  const isLastSection = !section || section.index === section.count - 1;

  useEffect(() => {
    const tick = () => setNow(Date.now() + clockOffset);
    const timer = window.setInterval(tick, 1000);
    // Background tabs slow timers down; catch up as soon as the learner comes back.
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [clockOffset]);

  useEffect(() => {
    if (left <= 0 && !hasSubmittedRef.current) {
      hasSubmittedRef.current = true;
      onAutoSubmit();
    }
  }, [left, onAutoSubmit]);

  useEffect(() => {
    if (
      section &&
      !isLastSection &&
      left > 0 &&
      sectionLeft <= 0 &&
      endedSectionRef.current !== section.index
    ) {
      endedSectionRef.current = section.index;
      // Outside the effect, so the page's flushSync can render the next section at once.
      window.setTimeout(() => onSectionEnd?.(now), 0);
    }
  }, [isLastSection, left, now, onSectionEnd, section, sectionLeft]);

  let text = `Thời gian còn lại ${formatExamClock(left)}`;
  if (left <= 0) {
    text = "Hết giờ: Reng đang nộp bài…";
  } else if (section) {
    text = `Phần ${section.index + 1}/${section.count}: còn ${formatExamClock(sectionLeft)}`;
  }
  return (
    <div className="exam-clock">
      <div className="exam-clock-row">
        <p
          className="deadline-countdown"
          role="timer"
          data-urgent={sectionLeft <= URGENT_MS || undefined}
        >
          {text}
        </p>
        {onPause && left > 0 && (
          <Button
            variant="outline"
            className="exam-pause"
            disabled={isPausing || isPauseDisabled}
            title="Dừng đồng hồ tại đây, làm tiếp sau"
            onClick={onPause}
          >
            <Pause size={16} aria-hidden="true" />
            {isPausing ? "Đang tạm dừng…" : "Tạm dừng"}
          </Button>
        )}
      </div>
      {section && left > 0 && (
        <p className="exam-pacing">
          {isLastSection
            ? "Hết giờ phần cuối thì tự nộp bài"
            : `Hết giờ tự sang phần ${section.index + 2}`}
        </p>
      )}
    </div>
  );
}
