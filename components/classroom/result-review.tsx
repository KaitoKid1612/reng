"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

import type { ReactNode } from "react";

export interface ReviewEntry {
  id: string;
  /** The question's number in the whole attempt, kept when a filter hides other answers. */
  number: number;
  isCorrect: boolean;
  isBlank: boolean;
  /** The part of the test the question belongs to, for the map; null when it has none. */
  sectionLabel: string | null;
  /** The graded answer itself (ResultRow), rendered on the server. */
  node: ReactNode;
}

type ReviewView = "single" | "all";

const VIEW_KEY = "reng-review-view";
const VIEW_OPTIONS: readonly { value: ReviewView; label: string }[] = [
  { value: "single", label: "Từng câu" },
  { value: "all", label: "Cả bài" },
];
const ROW_ID = /^#result-q(\d+)$/;
const PHONE_QUERY = "(max-width: 600px)";

function readView(): ReviewView {
  try {
    return localStorage.getItem(VIEW_KEY) === "all" ? "all" : "single";
  } catch {
    return "single";
  }
}

function saveView(view: ReviewView) {
  try {
    localStorage.setItem(VIEW_KEY, view);
  } catch {
    // The choice then lasts for this page only.
  }
}

function stateOf(entry: ReviewEntry) {
  return entry.isCorrect ? "correct" : "wrong";
}

function describeEntry(entry: ReviewEntry) {
  if (entry.isCorrect) {
    return "đúng";
  }
  return entry.isBlank ? "sai, bỏ trống" : "sai";
}

// Where the graded questions are reviewed: a map of every question (✓ right, ✗ wrong), then one
// question at a time with jumps to the next wrong answer, instead of one long list. Opening on the
// first wrong answer puts the learner straight at what there is to learn. A link such as
// #result-q58 opens that question. "Cả bài" brings the whole list back; phones keep one at a time.
export function ResultReview({ entries }: { entries: readonly ReviewEntry[] }) {
  const firstWrong = entries.findIndex((entry) => !entry.isCorrect);
  const [view, setView] = useState<ReviewView>("single");
  const [index, setIndex] = useState(Math.max(0, firstWrong));
  const mapRef = useRef<HTMLDetailsElement>(null);
  const topNavRef = useRef<HTMLElement>(null);
  // What the next render brings into view: the question itself (a link to it, the whole list), or
  // the top of the review when moving on from below left it out of sight.
  const scrollRef = useRef<"row" | "top" | null>(null);

  const wrongIndexes = entries.flatMap((entry, position) => (entry.isCorrect ? [] : [position]));
  const current = entries[index] ?? entries[0];
  const previousWrong = [...wrongIndexes].reverse().find((position) => position < index);
  const nextWrong = wrongIndexes.find((position) => position > index);
  const wrongOrdinal = wrongIndexes.indexOf(index) + 1;
  const isSingle = view === "single";

  function select(position: number) {
    scrollRef.current = "top";
    setIndex(position);
    const number = entries[position]?.number;
    if (number !== undefined) {
      // The address keeps the place: a reload or a shared link opens the same question.
      window.history.replaceState(null, "", `#result-q${number}`);
    }
  }

  // Phones always show one question, and the map starts folded there so it never pushes the
  // question below the fold; the stored choice and a #result-q link are applied after hydration.
  useEffect(() => {
    const isPhone = window.matchMedia(PHONE_QUERY).matches;
    setView(isPhone ? "single" : readView());
    if (isPhone && mapRef.current) {
      mapRef.current.open = false;
    }
    function openFromHash() {
      const match = ROW_ID.exec(window.location.hash);
      const position = match ? entries.findIndex((entry) => entry.number === Number(match[1])) : -1;
      if (position >= 0) {
        scrollRef.current = "row";
        setIndex(position);
      }
    }
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [entries]);

  // The chosen question comes into view once it is on the page (it is mounted by the render that
  // follows the change of index or view).
  useEffect(() => {
    const target = scrollRef.current;
    scrollRef.current = null;
    if (!target || !current) {
      return;
    }
    if (target === "row") {
      document.getElementById(`result-q${current.number}`)?.scrollIntoView({ block: "start" });
      return;
    }
    // Moving on from the buttons under a long answer: the new question starts at the top. The top
    // buttons are not shown on a phone, where the question itself is the anchor.
    const nav = topNavRef.current;
    const anchor =
      nav && nav.offsetParent !== null ? nav : document.getElementById(`result-q${current.number}`);
    const top = anchor?.getBoundingClientRect().top ?? 0;
    if (anchor && (top < 80 || top > 400)) {
      anchor.scrollIntoView({ block: "start" });
    }
  }, [index, view, current]);

  // ← and → move between questions, unless the learner is typing or operating a control that
  // uses the arrows itself.
  useEffect(() => {
    if (!isSingle) {
      return;
    }
    function handleKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return;
      }
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest("input, textarea, select, [contenteditable], [role='slider']")) {
        return;
      }
      if (event.key === "ArrowLeft" && index > 0) {
        select(index - 1);
      } else if (event.key === "ArrowRight" && index < entries.length - 1) {
        select(index + 1);
      }
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
    // select only reads entries, which this effect depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSingle, index, entries]);

  if (!current) {
    return null;
  }

  function handleViewChange(next: ReviewView) {
    setView(next);
    saveView(next);
    scrollRef.current = "row";
  }

  function handleMapSelect(position: number) {
    if (isSingle) {
      select(position);
      return;
    }
    // The whole list is on the page: the map scrolls to the question.
    setIndex(position);
    document
      .getElementById(`result-q${entries[position].number}`)
      ?.scrollIntoView({ block: "start" });
  }

  // Consecutive questions of one part share a group, so the map reads like the test's sections.
  const groups: { label: string | null; positions: number[] }[] = [];
  entries.forEach((entry, position) => {
    const last = groups[groups.length - 1];
    if (last && last.label === entry.sectionLabel) {
      last.positions.push(position);
    } else {
      groups.push({ label: entry.sectionLabel, positions: [position] });
    }
  });

  const nav = (where: "top" | "bottom") => (
    <nav
      ref={where === "top" ? topNavRef : undefined}
      className="result-review-nav"
      data-where={where}
      aria-label={`Chuyển câu (${where === "top" ? "trên" : "dưới"})`}
    >
      {/* With one question shown (a filter such as Sai), every step button would be off. */}
      {entries.length > 1 && (
        <div className="result-review-step">
          <Button variant="outline" disabled={index === 0} onClick={() => select(index - 1)}>
            <ChevronLeft size={18} aria-hidden="true" />
            Câu trước
          </Button>
          <Button
            variant="outline"
            disabled={index === entries.length - 1}
            onClick={() => select(index + 1)}
          >
            Câu sau
            <ChevronRight size={18} aria-hidden="true" />
          </Button>
        </div>
      )}
      <p className="result-review-position">
        Câu {current.number}
        {wrongOrdinal > 0 && (
          <span className="muted">
            {" "}
            · câu sai thứ {wrongOrdinal}/{wrongIndexes.length}
          </span>
        )}
      </p>
      {wrongIndexes.length > 0 && entries.length > 1 && (
        <div className="result-review-wrong">
          <Button
            variant="ghost"
            disabled={previousWrong === undefined}
            onClick={() => previousWrong !== undefined && select(previousWrong)}
          >
            <ChevronLeft size={18} aria-hidden="true" />
            Câu sai trước
          </Button>
          <Button
            disabled={nextWrong === undefined}
            onClick={() => nextWrong !== undefined && select(nextWrong)}
          >
            Câu sai tiếp
            <ChevronRight size={18} aria-hidden="true" />
          </Button>
        </div>
      )}
    </nav>
  );

  return (
    <div className="result-review" data-view={view}>
      <div className="result-review-head">
        <details ref={mapRef} className="question-map result-map" open>
          <summary>
            Danh sách câu
            {wrongIndexes.length > 0 ? ` · ${wrongIndexes.length} câu sai` : " · đúng hết"}
          </summary>
          {groups.map((group) => (
            <div key={group.positions[0]} className="result-map-group">
              {group.label && (
                <p className="result-map-label">
                  {group.label}
                  <span className="muted">
                    {" "}
                    · sai{" "}
                    {group.positions.filter((position) => !entries[position].isCorrect).length}
                  </span>
                </p>
              )}
              <div className="question-map-grid">
                {group.positions.map((position) => {
                  const entry = entries[position];
                  return (
                    <button
                      key={entry.id}
                      type="button"
                      data-state={stateOf(entry)}
                      aria-current={isSingle && position === index ? "step" : undefined}
                      aria-label={`Câu ${entry.number}, ${describeEntry(entry)}`}
                      onClick={() => handleMapSelect(position)}
                    >
                      {entry.number}
                      <span className="question-map-mark" aria-hidden="true">
                        {entry.isCorrect ? "✓" : "✗"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </details>
        <div className="attempt-view-toggle" role="group" aria-label="Cách xem lại các câu">
          {VIEW_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={view === option.value}
              onClick={() => handleViewChange(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      {isSingle && nav("top")}
      <p className="visually-hidden" role="status">
        {isSingle ? `Đang xem câu ${current.number}, ${describeEntry(current)}.` : ""}
      </p>
      {entries.map((entry, position) =>
        !isSingle || position === index ? (
          <div key={entry.id} className="result-review-row">
            {entry.node}
          </div>
        ) : null,
      )}
      {isSingle && nav("bottom")}
    </div>
  );
}
