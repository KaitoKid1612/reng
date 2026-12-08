"use client";

import { Eraser, Undo2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { StrokeNumbers } from "@/components/kanji/kanji-stroke-order";
import { Button } from "@/components/ui/button";
import { KANJI_STROKE_GRID } from "@/lib/kanji-strokes";

import type { PointerEvent } from "react";

interface KanjiWritingPadProps {
  kanji: string;
  strokes: readonly string[];
}

interface Point {
  x: number;
  y: number;
}

// The learner's line, in KanjiVG grid units, about as thick as the model's strokes.
const INK_WIDTH = 4;

// Lines are kept in grid units and drawn again at the canvas's own pixel size, so a resize or a
// high-density screen keeps them sharp; the colour follows the theme through `color`.
function drawLines(canvas: HTMLCanvasElement | null, current: readonly Point[][]) {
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
  context.strokeStyle = getComputedStyle(canvas).color;
  context.lineWidth = INK_WIDTH * scale;
  context.lineCap = "round";
  context.lineJoin = "round";
  for (const line of current) {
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
  }
}

/**
 * A square to write the character in with a finger, pen or mouse, over its faint outline. Nothing
 * is graded: the learner compares with the model, and the number of strokes is counted against it.
 */
export function KanjiWritingPad({ kanji, strokes }: KanjiWritingPadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef<Point[] | null>(null);
  const [lines, setLines] = useState<Point[][]>([]);
  const [hasOutline, setHasOutline] = useState(true);
  const [isComparing, setIsComparing] = useState(false);

  useEffect(() => {
    drawLines(canvasRef.current, lines);
    const observer = new ResizeObserver(() => drawLines(canvasRef.current, lines));
    if (canvasRef.current) {
      observer.observe(canvasRef.current);
    }
    return () => observer.disconnect();
  }, [lines]);

  function toPoint(event: PointerEvent<HTMLCanvasElement>): Point {
    const box = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * KANJI_STROKE_GRID,
      y: ((event.clientY - box.top) / box.height) * KANJI_STROKE_GRID,
    };
  }

  function handlePointerDown(event: PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    drawingRef.current = [toPoint(event)];
    setIsComparing(false);
    drawLines(canvasRef.current, [...lines, drawingRef.current]);
  }

  function handlePointerMove(event: PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) {
      return;
    }
    drawingRef.current.push(toPoint(event));
    drawLines(canvasRef.current, [...lines, drawingRef.current]);
  }

  function handlePointerUp() {
    const line = drawingRef.current;
    drawingRef.current = null;
    if (line) {
      setLines((current) => [...current, line]);
    }
  }

  function handleClear() {
    setLines([]);
    setIsComparing(false);
  }

  let countNote = `Chữ ${kanji} có ${strokes.length} nét.`;
  if (lines.length > 0) {
    countNote =
      lines.length === strokes.length
        ? `Bạn viết ${lines.length}/${strokes.length} nét, đủ số nét.`
        : `Bạn viết ${lines.length}/${strokes.length} nét.`;
  }

  return (
    <div className="kanji-writing">
      <div className="kanji-writing-pad" data-comparing={isComparing}>
        <svg viewBox={`0 0 ${KANJI_STROKE_GRID} ${KANJI_STROKE_GRID}`} aria-hidden="true">
          <path className="kanji-stroke-guide" d="M54.5 0V109M0 54.5H109" />
          {hasOutline && (
            <g className="kanji-stroke-outline">
              {strokes.map((stroke, index) => (
                <path key={index} d={stroke} />
              ))}
            </g>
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
      <p className="small muted" aria-live="polite">
        {countNote}
      </p>
      <div className="kanji-writing-actions">
        <Button
          variant="outline"
          onClick={() => setLines((current) => current.slice(0, -1))}
          disabled={!lines.length}
        >
          <Undo2 size={16} aria-hidden="true" />
          Xoá nét cuối
        </Button>
        <Button variant="outline" onClick={handleClear} disabled={!lines.length}>
          <Eraser size={16} aria-hidden="true" />
          Viết lại
        </Button>
        <Button
          variant="outline"
          onClick={() => setIsComparing((current) => !current)}
          aria-pressed={isComparing}
        >
          So với chữ mẫu
        </Button>
        <label className="choice-label">
          <input
            type="checkbox"
            checked={hasOutline}
            onChange={(event) => setHasOutline(event.target.checked)}
          />
          Hiện chữ mờ để viết theo
        </label>
      </div>
    </div>
  );
}
