"use client";

import { Star } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { isBuiltRight } from "@/lib/kanji-parts";
import { starsFor } from "@/lib/kanji-learning";
import { KANJI_STROKE_GRID } from "@/lib/kanji-strokes";

import type { BuildRound } from "@/lib/kanji-parts";

interface KanjiBuildGameProps {
  rounds: BuildRound[];
  strokes: Record<string, string[]>;
  learnHref: string;
}

type RoundState = "playing" | "solved" | "shown";

// Wrong tries after which the answer can be shown.
const TRIES_BEFORE_ANSWER = 2;

// The parts of the answer in tile order: which tile stands for which part (a part used twice, 木
// in 林, matches its tiles in turn), so a tile and the strokes it makes share a colour.
function partIndexOfTiles(round: BuildRound, picked: readonly number[]) {
  const result = new Map<number, number>();
  const used = new Set<number>();
  for (const tile of picked) {
    const index = round.parts.findIndex(
      (part, partIndex) => part.part === round.tiles[tile].part && !used.has(partIndex),
    );
    if (index >= 0) {
      used.add(index);
      result.set(tile, index);
    }
  }
  return result;
}

/** The character drawn with each part's strokes in that part's colour. */
function ColouredKanji({ round, strokes }: { round: BuildRound; strokes: readonly string[] }) {
  const partOfStroke = new Map<number, number>();
  round.parts.forEach((part, index) => {
    for (const stroke of part.strokes) {
      partOfStroke.set(stroke, index);
    }
  });
  return (
    <svg
      className="kanji-build-result"
      viewBox={`0 0 ${KANJI_STROKE_GRID} ${KANJI_STROKE_GRID}`}
      role="img"
      aria-label={`Chữ ${round.kanji}`}
    >
      {strokes.map((stroke, index) => (
        <path key={index} d={stroke} data-part={partOfStroke.get(index) ?? 0} />
      ))}
    </svg>
  );
}

/**
 * The "ghép chữ" game: each round gives a character's meaning and Hán Việt, and the learner picks
 * its parts among six tiles. A right build draws the character with each part in its tile's colour
 * and shows the memory tip; a wrong one marks the tiles that do not belong. Keys 1–6 pick tiles and
 * Enter builds or moves on.
 */
export function KanjiBuildGame({ rounds, strokes, learnHref }: KanjiBuildGameProps) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [wrongTiles, setWrongTiles] = useState<ReadonlySet<number>>(() => new Set());
  const [tries, setTries] = useState(0);
  const [state, setState] = useState<RoundState>("playing");
  const [message, setMessage] = useState("");
  const [firstTry, setFirstTry] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const nextRef = useRef<HTMLButtonElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const round = rounds[index];

  useEffect(() => {
    if (state !== "playing") {
      nextRef.current?.focus();
    }
  }, [state]);

  useEffect(() => {
    if (isFinished) {
      resultRef.current?.focus();
    }
  }, [isFinished]);

  function toggle(tile: number) {
    if (state !== "playing") {
      return;
    }
    setWrongTiles((current) => {
      const next = new Set(current);
      next.delete(tile);
      return next;
    });
    setPicked((current) =>
      current.includes(tile) ? current.filter((value) => value !== tile) : [...current, tile],
    );
  }

  function handleBuild() {
    if (!round || state !== "playing" || picked.length === 0) {
      return;
    }
    const parts = picked.map((tile) => round.tiles[tile].part);
    if (isBuiltRight(parts, round.parts)) {
      setState("solved");
      if (tries === 0) {
        setFirstTry((current) => current + 1);
      }
      setMessage(`Đúng rồi! ${round.kanji} = ${round.parts.map((part) => part.part).join(" + ")}`);
      return;
    }
    setTries((current) => current + 1);
    const matched = partIndexOfTiles(round, picked);
    const wrong = picked.filter((tile) => !matched.has(tile));
    setWrongTiles(new Set(wrong));
    setPicked((current) => current.filter((tile) => matched.has(tile)));
    if (wrong.length > 0) {
      const names = wrong.map((tile) => round.tiles[tile].part).join(", ");
      setMessage(`Chưa đúng: ${names} không có trong chữ này.`);
    } else {
      const missing = round.parts.length - picked.length;
      setMessage(`Đúng hướng rồi, còn thiếu ${missing} mảnh.`);
    }
  }

  function handleShowAnswer() {
    if (!round) {
      return;
    }
    const answer: number[] = [];
    for (const part of round.parts) {
      const tile = round.tiles.findIndex(
        (item, tileIndex) => item.part === part.part && !answer.includes(tileIndex),
      );
      answer.push(tile);
    }
    setPicked(answer);
    setWrongTiles(new Set());
    setState("shown");
    setMessage(`${round.kanji} = ${round.parts.map((part) => part.part).join(" + ")}`);
  }

  function handleNext() {
    if (index + 1 >= rounds.length) {
      setIsFinished(true);
      return;
    }
    setIndex(index + 1);
    setPicked([]);
    setWrongTiles(new Set());
    setTries(0);
    setState("playing");
    setMessage("");
  }

  // Keys on a computer: 1–6 pick a tile, Enter builds or goes on. Keys on a field, a link or a
  // button other than a tile keep their usual meaning.
  const keys = useRef({ toggle, handleBuild, handleNext, state });
  useEffect(() => {
    keys.current = { toggle, handleBuild, handleNext, state };
  });
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target;
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        (target instanceof HTMLElement &&
          target.closest("input, textarea, select, button, a") &&
          !target.closest(".kanji-build-tile"))
      ) {
        return;
      }
      const current = keys.current;
      const tile = Number(event.key) - 1;
      if (Number.isInteger(tile) && tile >= 0 && tile < 6) {
        event.preventDefault();
        current.toggle(tile);
      } else if (event.key === "Enter") {
        event.preventDefault();
        if (current.state === "playing") {
          current.handleBuild();
        } else {
          current.handleNext();
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  if (rounds.length === 0) {
    return <p>Nhóm này chưa có chữ nào ghép được từ các bộ.</p>;
  }

  if (isFinished || !round) {
    const stars = starsFor(firstTry, rounds.length);
    return (
      <section className="form-card kanji-build-done" aria-labelledby="build-done-title">
        <h2 id="build-done-title" ref={resultRef} tabIndex={-1}>
          Ghép xong {rounds.length} chữ
        </h2>
        <p>
          Đúng ngay từ lần đầu {firstTry}/{rounds.length} chữ.
        </p>
        <p className="kanji-writing-stars" role="img" aria-label={`${stars} trên 3 sao`}>
          {[1, 2, 3].map((value) => (
            <Star
              key={value}
              size={32}
              aria-hidden="true"
              data-lit={value <= stars}
              fill={value <= stars ? "currentColor" : "none"}
            />
          ))}
        </p>
        <div className="button-row">
          <Button onClick={() => router.refresh()}>Chơi ván mới</Button>
          <Link href={learnHref} className={buttonVariants({ variant: "outline" })}>
            Học chữ mới
          </Link>
        </div>
      </section>
    );
  }

  const matched = state === "playing" ? new Map<number, number>() : partIndexOfTiles(round, picked);
  const answered = state !== "playing";

  return (
    <section className="kanji-build" aria-label="Ghép chữ">
      <p className="question-meta">
        <span>
          Câu {index + 1}/{rounds.length}
        </span>
        <span>Đúng ngay: {firstTry}</span>
      </p>
      <progress
        className="kanji-build-progress"
        value={index}
        max={rounds.length}
        aria-label="Tiến độ ván chơi"
      />
      <div className="kanji-build-board">
        <p className="kanji-build-prompt">
          <span className="small muted">Ghép chữ có nghĩa</span>
          <strong>{round.prompt}</strong>
        </p>
        <div className="kanji-build-pan" aria-live="polite">
          {picked.length === 0 ? (
            <span className="muted small">Chọn các mảnh ghép thành chữ</span>
          ) : (
            picked.map((tile, position) => (
              <span key={tile} className="kanji-build-slot-wrap">
                {position > 0 && <span aria-hidden="true">＋</span>}
                <span className="kanji-build-slot" lang="ja" data-part={matched.get(tile)}>
                  {round.tiles[tile].part}
                </span>
              </span>
            ))
          )}
          <span aria-hidden="true">＝</span>
          {answered && strokes[round.kanji] ? (
            <ColouredKanji round={round} strokes={strokes[round.kanji]} />
          ) : (
            <span className="kanji-build-slot kanji-build-unknown" aria-label="Chữ cần ghép">
              {answered ? round.kanji : "?"}
            </span>
          )}
        </div>
      </div>
      <ul className="kanji-build-tiles">
        {round.tiles.map((tile, tileIndex) => (
          <li key={tileIndex}>
            <button
              type="button"
              className="kanji-build-tile"
              aria-pressed={picked.includes(tileIndex)}
              data-wrong={wrongTiles.has(tileIndex)}
              data-part={matched.get(tileIndex)}
              disabled={answered}
              onClick={() => toggle(tileIndex)}
              onKeyDown={(event) => {
                // Enter on a tile builds, as it does elsewhere; Space still picks the tile.
                if (event.key === "Enter") {
                  event.preventDefault();
                  event.stopPropagation();
                  handleBuild();
                }
              }}
            >
              <span className="kanji-build-tile-key" aria-hidden="true">
                {tileIndex + 1}
              </span>
              <span className="kanji-build-tile-part" lang="ja">
                {tile.part}
              </span>
              <span className="kanji-build-tile-name">{tile.name ?? " "}</span>
            </button>
          </li>
        ))}
      </ul>
      <p
        className="kanji-build-message"
        role="status"
        data-tone={wrongTiles.size > 0 || message.startsWith("Đúng hướng") ? "miss" : undefined}
      >
        {message}
      </p>
      {answered && <p className="kanji-build-tip">{round.tip}</p>}
      <div className="button-row">
        {answered ? (
          <Button ref={nextRef} onClick={handleNext}>
            {index + 1 >= rounds.length ? "Xem kết quả" : "Câu tiếp"}
          </Button>
        ) : (
          <>
            <Button onClick={handleBuild} disabled={picked.length === 0}>
              Ghép
            </Button>
            {tries >= TRIES_BEFORE_ANSWER && (
              <Button variant="outline" onClick={handleShowAnswer}>
                Xem đáp án
              </Button>
            )}
          </>
        )}
      </div>
      <p className="practice-keys-hint small muted">
        Bàn phím: phím 1–6 để chọn mảnh, Enter để ghép hoặc sang câu tiếp.
      </p>
    </section>
  );
}
