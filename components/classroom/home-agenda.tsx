"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { z } from "zod";

import { TodayRows } from "@/components/classroom/today-rows";

import type { TodayRow } from "@/lib/learner-today";

// The home page shows the start of the day; Lớp của tôi has the rest.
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
// panel.
export function HomeAgenda({ agenda, isLead }: HomeAgendaProps) {
  if (!agenda?.rows.length) {
    return null;
  }
  const rows: TodayRow[] = agenda.rows.slice(0, HOME_ROWS);
  const hidden = agenda.rows.length - rows.length + agenda.moreAssignmentCount;
  return (
    <section className="today-plan" aria-labelledby="agenda-title">
      <h2 id="agenda-title">Hôm nay học gì</h2>
      <TodayRows rows={rows} emphasizeFirstAction={isLead} />
      <p className="small today-more">
        <Link href="/classes">
          {hidden > 0 ? `Xem thêm ${hidden} việc ở Lớp của tôi` : "Mở Lớp của tôi"}
        </Link>
      </p>
    </section>
  );
}
