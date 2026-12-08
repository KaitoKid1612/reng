"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { KANJI_STROKE_GRID, strokeStart } from "@/lib/kanji-strokes";

import type { CSSProperties } from "react";

interface KanjiStrokeOrderProps {
  kanji: string;
  strokes: readonly string[];
}

interface StrokeNumbersProps {
  strokes: readonly string[];
}

// Each stroke's number sits just before its starting point, where a writing book prints it.
export function StrokeNumbers({ strokes }: StrokeNumbersProps) {
  return (
    <g className="kanji-stroke-numbers" aria-hidden="true">
      {strokes.map((stroke, index) => {
        const start = strokeStart(stroke);
        return (
          <text key={index} x={Math.max(4, start.x - 5)} y={Math.max(9, start.y - 3)}>
            {index + 1}
          </text>
        );
      })}
    </g>
  );
}

/**
 * The character drawn stroke by stroke from KanjiVG's paths, over its faint outline; "Xem lại"
 * draws it again. With reduced motion the strokes are shown at once, numbered.
 */
export function KanjiStrokeOrder({ kanji, strokes }: KanjiStrokeOrderProps) {
  const [round, setRound] = useState(0);
  return (
    <figure className="kanji-stroke-order">
      <svg
        key={round}
        viewBox={`0 0 ${KANJI_STROKE_GRID} ${KANJI_STROKE_GRID}`}
        role="img"
        aria-label={`Thứ tự viết chữ ${kanji}: ${strokes.length} nét`}
      >
        <path className="kanji-stroke-guide" d="M54.5 0V109M0 54.5H109" />
        <g className="kanji-stroke-outline">
          {strokes.map((stroke, index) => (
            <path key={index} d={stroke} />
          ))}
        </g>
        <g className="kanji-stroke-ink">
          {strokes.map((stroke, index) => (
            <path
              key={index}
              d={stroke}
              pathLength={1}
              style={{ "--stroke-index": index } as CSSProperties}
            />
          ))}
        </g>
        <StrokeNumbers strokes={strokes} />
      </svg>
      <figcaption>
        <span>{strokes.length} nét</span>
        <Button variant="ghost" onClick={() => setRound((current) => current + 1)}>
          <RotateCcw size={16} aria-hidden="true" />
          Xem lại nét viết
        </Button>
      </figcaption>
    </figure>
  );
}
