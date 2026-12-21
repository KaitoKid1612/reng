"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";

import { TodayRows } from "@/components/classroom/today-rows";

import type { TodayRow } from "@/lib/learner-today";

// The home page opens at the start of the day; the rest unfolds under it.
const HOME_ROWS = 4;

const rowSchema = z.object({
  key: z.string(),
  kind: z.string(),
  title: z.string(),
  href: z.string(),
  meta: z.string(),
  action: z.string(),
  isAction: z.boolean(),
  actionHref: z.string().optional(),
  isExternal: z.boolean().optional(),
});

const homeSchema = z.object({
  agenda: z
    .object({
      rows: z.array(rowSchema),
      moreAssignmentCount: z.number().int().nonnegative(),
    })
    .nullable(),
  // Teachers only: "Hôm nay dạy gì", as on /teach.
  teaching: z
    .object({ rows: z.array(rowSchema), moreCount: z.number().int().nonnegative() })
    .nullable()
    .optional(),
  streak: z
    .object({
      days: z.number().int().nonnegative(),
      hasStudiedToday: z.boolean(),
      previousMilestone: z.number().int().nonnegative(),
      nextMilestone: z.number().int().positive().nullable(),
      week: z.array(
        z.object({
          day: z.string(),
          state: z.enum(["studied", "missed", "today", "future"]),
        }),
      ),
    })
    .nullable()
    .optional(),
});

export type HomeData = z.infer<typeof homeSchema>;
type Agenda = NonNullable<HomeData["agenda"]>;

let lastHome: HomeData | undefined;
// A request started before the account answered, waiting for the page that shows it.
let pendingHome: Promise<HomeData> | null = null;

/** Called when the browser turns out to be signed out, so the next person never sees this day. */
export function forgetHomeAgenda() {
  lastHome = undefined;
  pendingHome = null;
}

const EMPTY_HOME: HomeData = { agenda: null, teaching: null, streak: null };

function requestHome() {
  return fetch("/api/me/agenda", { cache: "no-store" })
    .then((response) => (response.ok ? response.json() : EMPTY_HOME))
    .then((body: unknown) => homeSchema.parse(body));
}

/**
 * Starts reading today's plan while /api/me still answers who is signed in, so the start page
 * waits for one round trip instead of two in a row.
 */
export function prefetchHomeAgenda() {
  if (!pendingHome) {
    pendingHome = requestHome();
    pendingHome.catch(() => undefined);
  }
}

// Today's plan for the signed-in start page; undefined while it loads.
export function useHomeAgenda() {
  // Coming back to the page shows the last day at once while the new one loads.
  const [data, setData] = useState<HomeData | undefined>(lastHome);

  useEffect(() => {
    let isActive = true;
    const request = pendingHome ?? requestHome();
    pendingHome = null;
    request
      .then((home) => {
        lastHome = home;
        if (isActive) {
          setData(home);
        }
      })
      .catch(() => {
        if (isActive) {
          setData(EMPTY_HOME);
        }
      });
    return () => {
      isActive = false;
    };
  }, []);

  return data;
}

interface HomeAgendaProps {
  agenda: Agenda | null;
  // Off for a teacher, whose teaching leads the page.
  isLead: boolean;
}

// Signed-in learners see today's plan above the shortcuts; people with nothing to do today see no
// panel. The plan opens at its first rows and unfolds in place; Lớp của tôi lists every open
// assignment, including those past the plan's few.
export function HomeAgenda({ agenda, isLead }: HomeAgendaProps) {
  const [isExpanded, setExpanded] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  // The button leaves with the click, so focus moves to the first row it unfolded.
  useEffect(() => {
    if (isExpanded) {
      sectionRef.current?.querySelectorAll("li")[HOME_ROWS]?.querySelector("a")?.focus();
    }
  }, [isExpanded]);
  if (!agenda?.rows.length) {
    return null;
  }
  const rows: TodayRow[] = isExpanded ? agenda.rows : agenda.rows.slice(0, HOME_ROWS);
  const folded = agenda.rows.length - rows.length;
  return (
    <section className="today-plan" aria-labelledby="agenda-title" ref={sectionRef}>
      <h2 id="agenda-title">Hôm nay học gì</h2>
      <TodayRows rows={rows} emphasizeFirstAction={isLead} />
      <p className="small today-more">
        {folded > 0 && (
          <button type="button" className="link-button" onClick={() => setExpanded(true)}>
            Xem thêm {folded} việc
          </button>
        )}
        <Link href={agenda.moreAssignmentCount > 0 ? "/classes#open-work" : "/classes"}>
          {agenda.moreAssignmentCount > 0
            ? `Còn ${agenda.moreAssignmentCount} bài tập khác ở Lớp của tôi`
            : "Mở Lớp của tôi"}
        </Link>
      </p>
    </section>
  );
}
