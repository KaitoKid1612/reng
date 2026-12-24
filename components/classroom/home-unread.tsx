"use client";

import { WifiOff } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { DayPanel } from "@/components/ui/day-panel";

import type { ReactNode } from "react";

interface HomeUnreadProps {
  title: string;
  text: string;
  // The page has no other title while the account itself is unknown.
  headingLevel?: "h1" | "h2";
  onRetry: () => void;
  // Where else to go meanwhile.
  children?: ReactNode;
}

/**
 * In place of the day when it could not be read: silence would look like a day without homework.
 * It asks again by itself once the connection is back.
 */
export function HomeUnread({ title, text, headingLevel, onRetry, children }: HomeUnreadProps) {
  useEffect(() => {
    window.addEventListener("online", onRetry);
    return () => window.removeEventListener("online", onRetry);
  }, [onRetry]);
  return (
    <DayPanel
      titleId="home-unread-title"
      title={title}
      headingLevel={headingLevel}
      picture={<WifiOff size={56} strokeWidth={1.5} aria-hidden="true" />}
      text={<span role="alert">{text}</span>}
      actions={
        <>
          <Button onClick={onRetry}>Thử lại</Button>
          {children}
        </>
      }
    />
  );
}
