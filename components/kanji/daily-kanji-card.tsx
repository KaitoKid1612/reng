"use client";

import { RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { StrokeDrawing } from "@/components/kanji/kanji-stroke-order";
import { buttonVariants } from "@/components/ui/button";
import { parseDailyKanji } from "@/lib/daily-kanji";
import { KANJI_LEVEL_LABELS, KANJI_LEVELS } from "@/lib/kanji-levels";

import type { DailyKanji } from "@/lib/daily-kanji";
import type { KanjiLevel } from "@/lib/kanji-levels";

interface DailyKanjiCardProps {
  // The level that suits the learner; one picked on the card before takes its place.
  defaultLevel?: KanjiLevel;
}

const LEVEL_KEY = "reng-daily-kanji-level";

function readLevel() {
  try {
    const stored = window.localStorage.getItem(LEVEL_KEY);
    return KANJI_LEVELS.find((level) => level === stored);
  } catch {
    return undefined;
  }
}

function saveLevel(level: KanjiLevel) {
  try {
    window.localStorage.setItem(LEVEL_KEY, level);
  } catch {
    // The choice then lasts for this page only.
  }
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
export function DailyKanjiCard({ defaultLevel = "n5" }: DailyKanjiCardProps) {
  const [characters, setCharacters] = useState<DailyKanji[]>();
  const [level, setLevel] = useState<KanjiLevel>(defaultLevel);
  const [round, setRound] = useState(0);
  const [hasFailed, setFailed] = useState(false);
  useEffect(() => {
    let isActive = true;
    requestDailyKanji()
      .then((items) => {
        if (isActive) {
          setLevel(readLevel() ?? defaultLevel);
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
  }, [defaultLevel]);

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

  function handleLevel(next: KanjiLevel) {
    setLevel(next);
    saveLevel(next);
  }

  return (
    <section className="daily-kanji" aria-labelledby="daily-kanji-title">
      <div className="daily-kanji-head">
        <h2 id="daily-kanji-title">Chữ hôm nay</h2>
        <div className="daily-kanji-levels" role="group" aria-label="Cấp độ của chữ hôm nay">
          {characters.map((character) => (
            <button
              key={character.level}
              type="button"
              aria-pressed={character.level === item.level}
              onClick={() => handleLevel(character.level)}
            >
              {KANJI_LEVEL_LABELS[character.level]}
            </button>
          ))}
        </div>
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
