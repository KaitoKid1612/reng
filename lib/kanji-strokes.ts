// Stroke order from KanjiVG (CC BY-SA 3.0, credited on /sources): each kanji's strokes in writing
// order, as SVG path data on KanjiVG's 109 × 109 grid. Written by `npm run kanji:strokes`.
export const KANJI_STROKE_GRID = 109;

export type { KanjiStrokesFile } from "@/lib/kanji-vg-schema";

/** Where a stroke starts, for its number: the first point of its path. */
export function strokeStart(path: string) {
  const match = /^[Mm]\s*(-?[\d.]+)[\s,]*(-?[\d.]+)/u.exec(path);
  if (!match) {
    throw new Error(`A stroke path has no starting point: ${path.slice(0, 20)}`);
  }
  return { x: Number(match[1]), y: Number(match[2]) };
}

interface Point {
  x: number;
  y: number;
}

// How far a number sits from its stroke's start, and how close two numbers may come, in grid units
// (the numbers are drawn 8 units high, each digit about 5 wide).
const LABEL_OFFSETS = [6.5, 10];
const LABEL_GAP = 8;
const LABEL_MARGIN = 5;
const LABEL_HEIGHT = 7;
const DIGIT_WIDTH = 5;

/** The direction a stroke leaves its start: towards the first point after it that is not the start. */
function strokeDirection(path: string, start: Point): Point {
  const match = /^[Mm][-\d.\s,]+?([CcLlSsQq])([-\d.,\s]+)/u.exec(path);
  if (match) {
    const isRelative = match[1] === match[1].toLowerCase();
    const numbers = (match[2].match(/-?\d*\.?\d+/gu) ?? []).map(Number);
    for (let index = 0; index + 1 < numbers.length; index += 2) {
      const dx = isRelative ? numbers[index] : numbers[index] - start.x;
      const dy = isRelative ? numbers[index + 1] : numbers[index + 1] - start.y;
      const length = Math.hypot(dx, dy);
      if (length > 0.5) {
        return { x: dx / length, y: dy / length };
      }
    }
  }
  return { x: 1, y: 0 };
}

function clampToGrid(value: number) {
  return Math.min(KANJI_STROKE_GRID - LABEL_MARGIN, Math.max(LABEL_MARGIN, value));
}

/** The room between two numbers: negative when their digits would touch. */
function labelRoom(point: Point, label: number, other: Point, otherLabel: number) {
  const dx = Math.abs(point.x - other.x);
  const dy = Math.abs(point.y - other.y);
  const width = ((String(label).length + String(otherLabel).length) / 2) * DIGIT_WIDTH;
  return Math.min(Math.hypot(dx, dy) - LABEL_GAP, Math.max(dx - width, dy - LABEL_HEIGHT));
}

/**
 * Where to draw each stroke's number, as the centre of the text: just behind the stroke's start,
 * against the way it is written, as writing books print them. Strokes often start at the same
 * corner (日: 1 and 2), so a number that would touch an earlier one turns around the start point
 * to the free side, then a little further out, keeping the most room from the numbers already
 * placed.
 */
export function strokeNumberPositions(strokes: readonly string[]) {
  const placed: Point[] = [];
  for (const [index, stroke] of strokes.entries()) {
    const start = strokeStart(stroke);
    const direction = strokeDirection(stroke, start);
    const back = Math.atan2(-direction.y, -direction.x);
    const candidates = LABEL_OFFSETS.flatMap((offset) =>
      [0, 1, -1, 2, -2, 3, -3, 4].map((step) => {
        const angle = back + (step * Math.PI) / 4;
        return {
          x: clampToGrid(start.x + Math.cos(angle) * offset),
          y: clampToGrid(start.y + Math.sin(angle) * offset),
        };
      }),
    );
    const room = (point: Point) =>
      Math.min(
        Infinity,
        ...placed.map((other, otherIndex) => labelRoom(point, index + 1, other, otherIndex + 1)),
      );
    const free = candidates.find((point) => room(point) >= 0);
    const best =
      free ??
      candidates.reduce((current, point) => (room(point) > room(current) ? point : current));
    placed.push({ x: Math.round(best.x * 10) / 10, y: Math.round(best.y * 10) / 10 });
  }
  return placed;
}

/**
 * Each kanji's strokes from a KanjiVG XML release: the plain form of a character only (KanjiVG also
 * keeps variants such as 0571f-Kaisho), with its strokes in the order of their `-s<n>` numbers.
 */
export function extractKanjiVgStrokes(xml: string, characters: readonly string[]) {
  const wanted = new Set(characters);
  const strokes = new Map<string, string[]>();
  for (const block of xml.matchAll(/<kanji id="kvg:kanji_([0-9a-f]{5})">([\s\S]*?)<\/kanji>/gu)) {
    const character = String.fromCodePoint(Number.parseInt(block[1], 16));
    if (!wanted.has(character)) {
      continue;
    }
    const paths = [...block[2].matchAll(/<path id="[^"]*-s(\d+)"[^>]*?\sd="([^"]+)"/gu)]
      .map((path) => ({ number: Number(path[1]), data: path[2].replace(/\s+/gu, " ").trim() }))
      .sort((first, second) => first.number - second.number);
    const isNumbered = paths.every((path, index) => path.number === index + 1);
    if (!paths.length || !isNumbered) {
      throw new Error(`KanjiVG has no complete stroke list for ${character}`);
    }
    strokes.set(
      character,
      paths.map((path) => path.data),
    );
  }
  const result: Record<string, string[]> = {};
  const missing: string[] = [];
  for (const character of characters) {
    const paths = strokes.get(character);
    if (paths) {
      result[character] = paths;
    } else {
      missing.push(character);
    }
  }
  if (missing.length) {
    throw new Error(`KanjiVG has no strokes for ${missing.join(" ")}`);
  }
  return result;
}
