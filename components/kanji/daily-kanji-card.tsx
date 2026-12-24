"use client";

import { RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { StrokeDrawing } from "@/components/kanji/kanji-stroke-order";
import { StudyLevelSwitch } from "@/components/kanji/study-level-switch";
import { useStudyLevel } from "@/components/kanji/use-study-level";
import { buttonVariants } from "@/components/ui/button";
import { parseDailyKanji } from "@/lib/daily-kanji";

import type { DailyKanji } from "@/lib/daily-kanji";
import type { KanjiLevel } from "@/lib/kanji-levels";

interface DailyKanjiCardProps {
  // The level that suits the learner; one picked before takes its place.
  defaultLevel?: KanjiLevel;
  // A section of the start page, one card of the kanji block on /self-study.
  headingLevel?: "h2" | "h4";
  // False where a switch for the whole block stands above the card.
  hasLevelSwitch?: boolean;
}

async function requestDailyKanji() {
  const response = await fetch("/api/daily-kanji");
  if (!response.ok) {
    throw new Error("The kanji of the day could not be read");
  }
  return parseDailyKanji(await response.json());
}

/**
 * One kanji a day, the same for everyone at a level: it writes itself stroke by stroke, a tap
 * writes it again, and its card with the memory tip is one link away. An extra, so a failed read
 * leaves no trace on the page.
 */
export function DailyKanjiCard({
  defaultLevel = "n5",
  headingLevel: Heading = "h2",
  hasLevelSwitch = true,
}: DailyKanjiCardProps) {
  const [characters, setCharacters] = useState<DailyKanji[]>();
  const [round, setRound] = useState(0);
  const [hasFailed, setFailed] = useState(false);
  const level = useStudyLevel(defaultLevel);
  useEffect(() => {
    let isActive = true;
    requestDailyKanji()
      .then((items) => {
        if (isActive) {
          setCharacters(items);
        }
      })
      .catch(() => {
        if (isActive) {
          setFailed(true);
        }
      });
    return () => {
      isActive = false;
    };
  }, []);

  if (hasFailed) {
    return null;
  }
  if (!characters) {
    return <div className="daily-kanji daily-kanji-loading" aria-hidden="true" />;
  }
  const item = characters.find((character) => character.level === level) ?? characters[0];
  if (!item) {
    return null;
  }

  return (
    <section className="daily-kanji" aria-labelledby="daily-kanji-title">
      <div className="daily-kanji-head">
        <Heading id="daily-kanji-title">Chữ hôm nay</Heading>
        {hasLevelSwitch && <StudyLevelSwitch level={item.level} label="Cấp độ của chữ hôm nay" />}
      </div>
      <div className="daily-kanji-body">
        {/* The button lies over the whole square, so a tap anywhere writes the character again. */}
        <div className="daily-kanji-drawing">
          <StrokeDrawing key={`${item.kanji}:${round}`} kanji={item.kanji} strokes={item.strokes} />
          <button
            type="button"
            aria-label={`Viết lại chữ ${item.kanji}`}
            onClick={() => setRound((current) => current + 1)}
          >
            <RotateCcw size={16} aria-hidden="true" />
          </button>
        </div>
        <div>
          <p className="daily-kanji-name">{item.hanViet}</p>
          <p>{item.meaning}</p>
          <p className="daily-kanji-word">
            <span lang="ja">
              {item.word.written}
              {item.word.reading !== item.word.written && `（${item.word.reading}）`}
            </span>{" "}
            {item.word.meaning}
          </p>
        </div>
      </div>
      <Link href={item.href} className={buttonVariants({ variant: "outline" })}>
        Xem mẹo nhớ chữ này
      </Link>
    </section>
  );
}
