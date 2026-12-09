"use client";

import { Eraser, Lightbulb, Star, Undo2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { StrokeNumbers } from "@/components/kanji/kanji-stroke-order";
import { Button } from "@/components/ui/button";
import { gradeStroke, modelStrokes } from "@/lib/kanji-stroke-grading";
import { KANJI_STROKE_GRID, strokeStart } from "@/lib/kanji-strokes";

import type { Point, StrokeGrade } from "@/lib/kanji-stroke-grading";
import type { PointerEvent } from "react";

interface KanjiWritingPadProps {
  kanji: string;
  strokes: readonly string[];
}

// The learner's line, in KanjiVG grid units, about as thick as the model's strokes.
const INK_WIDTH = 4;
// How long a stroke that was not accepted stays on the square, in red, before it fades.
const MISS_SHOWN_MS = 700;

// Lines are kept in grid units and drawn again at the canvas's own pixel size, so a resize or a
// high-density screen keeps them sharp; the colour follows the theme through `color`.
function drawLines(
  canvas: HTMLCanvasElement | null,
  current: readonly Point[][],
  missed: readonly Point[] | null = null,
) {
  const context = canvas?.getContext("2d");
  if (!canvas || !context) {
    return;
  }
  const size = canvas.getBoundingClientRect().width;
  const ratio = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(size * ratio)) {
    canvas.width = Math.round(size * ratio);
    canvas.height = Math.round(size * ratio);
  }
  const scale = (size * ratio) / KANJI_STROKE_GRID;
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.lineWidth = INK_WIDTH * scale;
  context.lineCap = "round";
  context.lineJoin = "round";
  const style = getComputedStyle(canvas);
  const paint = (line: readonly Point[], colour: string) => {
    context.strokeStyle = colour;
    context.beginPath();
    line.forEach((point, index) => {
      if (index === 0) {
        context.moveTo(point.x * scale, point.y * scale);
      } else {
        context.lineTo(point.x * scale, point.y * scale);
      }
    });
    if (line.length === 1) {
      context.lineTo(line[0].x * scale + 0.1, line[0].y * scale);
    }
    context.stroke();
  };
  for (const line of current) {
    paint(line, style.color);
  }
  if (missed) {
    paint(missed, style.getPropertyValue("--wrong").trim() || style.color);
  }
}

function missMessage(grade: StrokeGrade, due: number) {
  const where = "bắt đầu từ chấm tròn";
  if (grade.kind === "reversed") {
    return `Nét ${due} viết ngược chiều. Viết lại, ${where}.`;
  }
  if (grade.kind === "out-of-order") {
    return `Đó là nét ${grade.stroke + 1}. Giờ cần viết nét ${due}, ${where}.`;
  }
  return `Nét ${due} chưa khớp. Thử lại, ${where}.`;
}

// Stars for a finished character: every stroke right the first time; one stroke or under a third
// of them missed first; more than that.
function starsFor(firstTry: number, total: number) {
  if (firstTry === total) {
    return 3;
  }
  return total - firstTry <= 1 || firstTry / total >= 0.7 ? 2 : 1;
}

/**
 * A square to write the character in with a finger, pen or mouse, over its faint outline. By
 * default each stroke is graded as it is written: a stroke that fits snaps to the model, one that
 * does not shows in red and says why, and a second miss shows the stroke to write. The learner can
 * turn grading off to write freely and compare with the model.
 */
export function KanjiWritingPad({ kanji, strokes }: KanjiWritingPadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef<Point[] | null>(null);
  const models = useMemo(() => modelStrokes(strokes), [strokes]);
  const [lines, setLines] = useState<Point[][]>([]);
  const [hasOutline, setHasOutline] = useState(true);
  const [isComparing, setIsComparing] = useState(false);
  const [isGraded, setIsGraded] = useState(true);
  // Graded writing: for each stroke accepted so far whether it was right the first time, misses on
  // the stroke that is due, the last stroke that missed (shown briefly) and what was said about it.
  const [results, setResults] = useState<boolean[]>([]);
  const [misses, setMisses] = useState(0);
  const [missed, setMissed] = useState<Point[] | null>(null);
  const [message, setMessage] = useState({ text: "", isMiss: false });
  const done = results.length;
  const firstTry = results.filter(Boolean).length;
  const isFinished = isGraded && done === strokes.length;

  useEffect(() => {
    const shown = isGraded ? [] : lines;
    drawLines(canvasRef.current, shown, missed);
    const observer = new ResizeObserver(() => drawLines(canvasRef.current, shown, missed));
    if (canvasRef.current) {
      observer.observe(canvasRef.current);
    }
    return () => observer.disconnect();
  }, [lines, missed, isGraded]);

  useEffect(() => {
    if (!missed) {
      return;
    }
    const timer = window.setTimeout(() => setMissed(null), MISS_SHOWN_MS);
    return () => window.clearTimeout(timer);
  }, [missed]);

  function toPoint(event: PointerEvent<HTMLCanvasElement>): Point {
    const box = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * KANJI_STROKE_GRID,
      y: ((event.clientY - box.top) / box.height) * KANJI_STROKE_GRID,
    };
  }

  function handlePointerDown(event: PointerEvent<HTMLCanvasElement>) {
    if (isFinished) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    drawingRef.current = [toPoint(event)];
    setIsComparing(false);
    setMissed(null);
    drawLines(canvasRef.current, [...(isGraded ? [] : lines), drawingRef.current]);
  }

  function handlePointerMove(event: PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) {
      return;
    }
    drawingRef.current.push(toPoint(event));
    drawLines(canvasRef.current, [...(isGraded ? [] : lines), drawingRef.current]);
  }

  function handlePointerUp() {
    const line = drawingRef.current;
    drawingRef.current = null;
    if (!line) {
      return;
    }
    if (!isGraded) {
      setLines((current) => [...current, line]);
      return;
    }
    const grade = gradeStroke(line, models, done);
    if (grade.kind === "correct") {
      const next = done + 1;
      const nextFirstTry = firstTry + (misses === 0 ? 1 : 0);
      setResults((current) => [...current, misses === 0]);
      setMisses(0);
      setMessage({
        text:
          next === strokes.length
            ? `Xong chữ ${kanji}! Đúng ngay từ lần đầu ${nextFirstTry}/${strokes.length} nét.`
            : `Nét ${next} đúng.`,
        isMiss: false,
      });
      drawLines(canvasRef.current, []);
      return;
    }
    setMisses((current) => current + 1);
    setMissed(line);
    setMessage({ text: missMessage(grade, done + 1), isMiss: true });
  }

  function handleClear() {
    setLines([]);
    setIsComparing(false);
    setResults([]);
    setMisses(0);
    setMissed(null);
    setMessage({ text: "", isMiss: false });
  }

  function handleUndo() {
    if (isGraded) {
      setResults((current) => current.slice(0, -1));
      setMisses(0);
      setMessage({ text: "", isMiss: false });
      return;
    }
    setLines((current) => current.slice(0, -1));
  }

  function handleModeChange(graded: boolean) {
    handleClear();
    setIsGraded(graded);
  }

  let note = `Chữ ${kanji} có ${strokes.length} nét.`;
  if (isGraded) {
    note =
      message.text || "Viết lần lượt từng nét, Reng chấm ngay. Viết sai thì Reng chỉ chỗ đặt bút.";
  } else if (lines.length > 0) {
    note =
      lines.length === strokes.length
        ? `Bạn viết ${lines.length}/${strokes.length} nét, đủ số nét.`
        : `Bạn viết ${lines.length}/${strokes.length} nét.`;
  }
  const due = isGraded && !isFinished ? done : null;
  const start = due === null ? null : strokeStart(strokes[due]);
  const stars = isFinished ? starsFor(firstTry, strokes.length) : 0;

  return (
    <div className="kanji-writing">
      <div className="kanji-writing-pad" data-comparing={isComparing} data-finished={isFinished}>
        <svg viewBox={`0 0 ${KANJI_STROKE_GRID} ${KANJI_STROKE_GRID}`} aria-hidden="true">
          <path className="kanji-stroke-guide" d="M54.5 0V109M0 54.5H109" />
          {hasOutline && (
            <g className="kanji-stroke-outline">
              {strokes.map((stroke, index) => (
                <path key={index} d={stroke} />
              ))}
            </g>
          )}
          {isGraded && (
            <g className="kanji-stroke-done">
              {strokes.slice(0, done).map((stroke, index) => (
                <path key={index} d={stroke} />
              ))}
            </g>
          )}
          {due !== null && misses >= 2 && (
            <path
              key={`hint-${due}`}
              className="kanji-stroke-hint"
              d={strokes[due]}
              pathLength={1}
            />
          )}
          {start && misses >= 1 && (
            <circle
              key={`start-${due}`}
              className="kanji-stroke-start"
              cx={start.x}
              cy={start.y}
              r={4}
            />
          )}
        </svg>
        <canvas
          ref={canvasRef}
          aria-label={`Ô tập viết chữ ${kanji}. Viết bằng ngón tay, bút hoặc chuột.`}
          role="img"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
        {isComparing && (
          <svg
            className="kanji-writing-model"
            viewBox={`0 0 ${KANJI_STROKE_GRID} ${KANJI_STROKE_GRID}`}
            aria-hidden="true"
          >
            <g className="kanji-stroke-model">
              {strokes.map((stroke, index) => (
                <path key={index} d={stroke} />
              ))}
            </g>
            <StrokeNumbers strokes={strokes} />
          </svg>
        )}
      </div>
      {isGraded && (
        <div className="kanji-writing-progress">
          <progress value={done} max={strokes.length} aria-label="Số nét đã viết đúng" />
          <span>
            {done}/{strokes.length} nét
          </span>
        </div>
      )}
      <p
        className="small kanji-writing-note"
        aria-live="polite"
        data-tone={isGraded && message.isMiss ? "miss" : undefined}
      >
        {note}
      </p>
      {isFinished && (
        <p className="kanji-writing-stars" role="img" aria-label={`${stars} trên 3 sao`}>
          {[1, 2, 3].map((value) => (
            <Star
              key={value}
              size={28}
              aria-hidden="true"
              data-lit={value <= stars}
              fill={value <= stars ? "currentColor" : "none"}
            />
          ))}
        </p>
      )}
      <div className="kanji-writing-actions">
        <Button variant="outline" onClick={handleUndo} disabled={isGraded ? !done : !lines.length}>
          <Undo2 size={16} aria-hidden="true" />
          Xoá nét cuối
        </Button>
        <Button
          variant="outline"
          onClick={handleClear}
          disabled={isGraded ? !done && !message.text : !lines.length}
        >
          <Eraser size={16} aria-hidden="true" />
          Viết lại
        </Button>
        {isGraded ? (
          <Button
            variant="outline"
            onClick={() => setMisses((current) => Math.max(current, 2))}
            disabled={isFinished || misses >= 2}
          >
            <Lightbulb size={16} aria-hidden="true" />
            Gợi ý nét
          </Button>
        ) : (
          <Button
            variant="outline"
            onClick={() => setIsComparing((current) => !current)}
            aria-pressed={isComparing}
          >
            So với chữ mẫu
          </Button>
        )}
        <label className="choice-label">
          <input
            type="checkbox"
            checked={hasOutline}
            onChange={(event) => setHasOutline(event.target.checked)}
          />
          Hiện chữ mờ để viết theo
        </label>
        <label className="choice-label">
          <input
            type="checkbox"
            checked={isGraded}
            onChange={(event) => handleModeChange(event.target.checked)}
          />
          Chấm từng nét
        </label>
      </div>
    </div>
  );
}
