"use client";

import Link from "next/link";

import { useStudyLevel } from "@/components/kanji/use-study-level";
import { buttonVariants } from "@/components/ui/button";

import type { KanjiLevel } from "@/lib/kanji-levels";

interface NewKanjiLinkProps {
  // The level that suits the learner; one picked before takes its place.
  defaultLevel?: KanjiLevel;
}

/**
 * Starts a batch of new kanji. Its quiz puts them into the review schedule, which earns the day's
 * stamp: the one way to study that never waits for a teacher or a due card.
 */
export function NewKanjiLink({ defaultLevel = "n5" }: NewKanjiLinkProps) {
  const level = useStudyLevel(defaultLevel);
  return (
    <Link href={`/jlpt-kanji/${level}/learn`} className={buttonVariants()}>
      Học chữ mới
    </Link>
  );
}
