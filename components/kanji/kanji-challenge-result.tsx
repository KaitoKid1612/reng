"use client";

import { Trophy } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { Celebration } from "@/components/ui/score-ring";
import { describeRecord } from "@/lib/kanji-challenge";

import type { ChallengeScore } from "@/lib/kanji-challenge";

// What the end screen shows about a character asked: its meaning and its card in the list.
export interface ChallengeCharacter {
  label: string;
  href: string;
}

interface KanjiChallengeResultProps {
  title: string;
  score: ChallengeScore;
  // The record before this game; null for a game without the clock, which keeps none.
  previousBest: number | null;
  characters: Record<string, ChallengeCharacter>;
  learnHref: string;
}

/** The end of a game: the points against the record, what went right, and the missed characters. */
export function KanjiChallengeResult({
  title,
  score,
  previousBest,
  characters,
  learnHref,
}: KanjiChallengeResultProps) {
  const router = useRouter();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const record = previousBest === null ? null : describeRecord(score.points, previousBest);
  useEffect(() => {
    titleRef.current?.focus();
  }, []);
  return (
    <>
      <section className="feature-panel challenge-panel" aria-labelledby="challenge-over-title">
        <h2 id="challenge-over-title" ref={titleRef} tabIndex={-1}>
          {title}
        </h2>
        <p className="kanji-challenge-points">
          <strong>{score.points}</strong> điểm
        </p>
        {record && (
          <p className="kanji-challenge-best">
            <Trophy size={18} aria-hidden="true" /> {record.text}
          </p>
        )}
        {record?.isNew && <Celebration />}
        <ul className="challenge-rules">
          <li>
            <strong>{score.right}</strong> câu đúng
          </li>
          <li>
            <strong>{score.wrong}</strong> câu sai
          </li>
          <li>
            <strong>{score.bestCombo}</strong> đúng liền nhau
          </li>
        </ul>
        <div className="button-row">
          <Button onClick={() => router.refresh()}>Chơi lại</Button>
          <Link href={learnHref} className={buttonVariants({ variant: "outline" })}>
            Học chữ mới
          </Link>
        </div>
      </section>
      {score.missed.length > 0 && (
        <section className="section-block" aria-labelledby="challenge-missed-title">
          <h2 id="challenge-missed-title">Chữ cần xem lại</h2>
          <ul className="kanji-challenge-missed">
            {score.missed.map((kanji) => (
              <li key={kanji}>
                <Link href={characters[kanji]?.href ?? learnHref}>
                  <span className="writing-square" lang="ja">
                    {kanji}
                  </span>
                  <span>{characters[kanji]?.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
