"use client";

import { RotateCcw } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { KANJI_STROKE_GRID, strokeNumberPositions } from "@/lib/kanji-strokes";

import type { CSSProperties } from "react";

interface KanjiStrokeOrderProps {
  kanji: string;
  strokes: readonly string[];
}

interface StrokeNumbersProps {
  strokes: readonly string[];
}

// Each stroke's number sits just behind its starting point, where a writing book prints it.
export function StrokeNumbers({ strokes }: StrokeNumbersProps) {
  return (
    <g className="kanji-stroke-numbers" aria-hidden="true">
      {strokeNumberPositions(strokes).map((position, index) => (
        <text key={index} x={position.x} y={position.y}>
          {index + 1}
        </text>
      ))}
    </g>
  );
}

/**
 * The character drawn stroke by stroke from KanjiVG's paths, over its faint outline, when it
 * appears. With reduced motion the strokes are shown at once, numbered.
 */
export function StrokeDrawing({ kanji, strokes }: KanjiStrokeOrderProps) {
  return (
    <svg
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
  );
}

/** The drawing with its stroke count; "Xem lại" draws it again. */
export function KanjiStrokeOrder({ kanji, strokes }: KanjiStrokeOrderProps) {
  const [round, setRound] = useState(0);
  return (
    <figure className="kanji-stroke-order">
      <StrokeDrawing key={round} kanji={kanji} strokes={strokes} />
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
