// Grades a stroke written in the writing square against KanjiVG's model strokes, all on the
// 109 × 109 grid. A stroke passes when it follows the model stroke's path closely enough, starts
// and ends at the right ends and has about its length; a stroke that fits the model backwards or
// fits a later stroke better is reported as such, so the learner hears what went wrong.

export interface Point {
  x: number;
  y: number;
}

export type StrokeGrade =
  | { kind: "correct" }
  | { kind: "reversed" }
  | { kind: "out-of-order"; stroke: number }
  | { kind: "wrong" };

// Points each stroke is compared at, spread evenly along its length.
const SAMPLES = 24;
// How far, in grid units, a stroke may stray from the model: on average along its length, and at
// its two ends. The model strokes are about 3 units thick and often 8–12 units apart.
const MAX_MEAN_DISTANCE = 12;
const MAX_END_DISTANCE = 20;
// A dot (丶) is a few units long; anything shorter than this counts as this long when lengths are
// compared, so a tap or a short flick still passes for it.
const MIN_LENGTH = 12;
const MIN_LENGTH_RATIO = 0.4;
const MAX_LENGTH_RATIO = 2.2;
// A later stroke must fit this much better than the expected one before the stroke is called out
// of order; close strokes (the bars of 目) are otherwise given to the stroke that is due.
const OUT_OF_ORDER_MARGIN = 0.6;

// Numbers each drawing command takes: a cubic curve, a smooth curve, a line.
const PARAMETER_COUNTS: Record<string, number> = { C: 6, S: 4, L: 2 };

function cubicPoint(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return {
    x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
    y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
  };
}

/**
 * Points along an SVG path of the kind KanjiVG writes (M, C, S and L, absolute or relative), each
 * curve cut into short straight pieces. Enough to measure and compare strokes, not to draw them.
 */
export function pathPoints(path: string): Point[] {
  const points: Point[] = [];
  let current: Point = { x: 0, y: 0 };
  let lastControl: Point | null = null;
  for (const [, command, rawNumbers] of path.matchAll(/([MmCcSsLl])([^MmCcSsLl]*)/gu)) {
    const numbers = (rawNumbers.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gu) ?? []).map(Number);
    const isRelative = command === command.toLowerCase();
    const at = (index: number): Point => ({
      x: numbers[index] + (isRelative ? current.x : 0),
      y: numbers[index + 1] + (isRelative ? current.y : 0),
    });
    const upper = command.toUpperCase();
    if (upper === "M") {
      current = at(0);
      points.push(current);
      lastControl = null;
      continue;
    }
    const size = PARAMETER_COUNTS[upper] ?? 2;
    for (let index = 0; index + size <= numbers.length; index += size) {
      if (upper === "L") {
        current = at(index);
        points.push(current);
        lastControl = null;
        continue;
      }
      // S mirrors the previous curve's second control point, or starts at the current point.
      const mirrored = lastControl
        ? { x: 2 * current.x - lastControl.x, y: 2 * current.y - lastControl.y }
        : current;
      const first: Point = upper === "C" ? at(index) : mirrored;
      const second = upper === "C" ? at(index + 2) : at(index);
      const end = upper === "C" ? at(index + 4) : at(index + 2);
      for (let step = 1; step <= 8; step++) {
        points.push(cubicPoint(current, first, second, end, step / 8));
      }
      lastControl = second;
      current = end;
    }
  }
  return points;
}

export function lineLength(points: readonly Point[]) {
  let length = 0;
  for (let index = 1; index < points.length; index++) {
    length += Math.hypot(
      points[index].x - points[index - 1].x,
      points[index].y - points[index - 1].y,
    );
  }
  return length;
}

/** `count` points spread evenly along a line by distance travelled, from its first to its last. */
export function resample(points: readonly Point[], count = SAMPLES): Point[] {
  if (points.length === 0) {
    return [];
  }
  const total = lineLength(points);
  if (points.length === 1 || total === 0) {
    return Array.from({ length: count }, () => ({ ...points[0] }));
  }
  const result: Point[] = [{ ...points[0] }];
  let segment = 1;
  let walked = 0;
  for (let index = 1; index < count - 1; index++) {
    const target = (total * index) / (count - 1);
    while (segment < points.length - 1) {
      const piece = Math.hypot(
        points[segment].x - points[segment - 1].x,
        points[segment].y - points[segment - 1].y,
      );
      if (walked + piece >= target) {
        break;
      }
      walked += piece;
      segment++;
    }
    const from = points[segment - 1];
    const to = points[segment];
    const piece = Math.hypot(to.x - from.x, to.y - from.y);
    const t = piece === 0 ? 0 : Math.min(1, (target - walked) / piece);
    result.push({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t });
  }
  result.push({ ...points[points.length - 1] });
  return result;
}

function meanDistance(first: readonly Point[], second: readonly Point[]) {
  let sum = 0;
  for (let index = 0; index < first.length; index++) {
    sum += Math.hypot(first[index].x - second[index].x, first[index].y - second[index].y);
  }
  return sum / first.length;
}

// A hand's tremor adds length to a short stroke when every pointer event is kept; points closer
// than this to the last one kept are dropped before the line is measured.
const MIN_STEP = 2;

/** The learner's line without the points that only record a trembling hand. */
export function smoothLine(points: readonly Point[]): Point[] {
  if (points.length < 3) {
    return [...points];
  }
  const kept: Point[] = [points[0]];
  for (const point of points.slice(1, -1)) {
    const last = kept[kept.length - 1];
    if (Math.hypot(point.x - last.x, point.y - last.y) >= MIN_STEP) {
      kept.push(point);
    }
  }
  kept.push(points[points.length - 1]);
  return kept;
}

/** The model strokes sampled once per character, for grading each stroke the learner writes. */
export function modelStrokes(strokes: readonly string[]) {
  return strokes.map((stroke) => {
    const points = pathPoints(stroke);
    return { points: resample(points), length: lineLength(points) };
  });
}

export type ModelStroke = ReturnType<typeof modelStrokes>[number];

// How badly a written stroke misses a model stroke, or Infinity when it cannot be that stroke.
function miss(written: readonly Point[], writtenLength: number, model: ModelStroke) {
  const ratio = Math.max(writtenLength, MIN_LENGTH) / Math.max(model.length, MIN_LENGTH);
  if (ratio < MIN_LENGTH_RATIO || ratio > MAX_LENGTH_RATIO) {
    return Infinity;
  }
  const last = written.length - 1;
  const modelLast = model.points.length - 1;
  const startGap = Math.hypot(written[0].x - model.points[0].x, written[0].y - model.points[0].y);
  const endGap = Math.hypot(
    written[last].x - model.points[modelLast].x,
    written[last].y - model.points[modelLast].y,
  );
  const mean = meanDistance(written, model.points);
  if (mean > MAX_MEAN_DISTANCE || startGap > MAX_END_DISTANCE || endGap > MAX_END_DISTANCE) {
    return Infinity;
  }
  return mean;
}

/**
 * Grades the learner's line as stroke `expected` (0-based) of a character. Strokes before
 * `expected` are done, so only it and the strokes after it are candidates.
 */
export function gradeStroke(
  line: readonly Point[],
  models: readonly ModelStroke[],
  expected: number,
): StrokeGrade {
  const smooth = smoothLine(line);
  const written = resample(smooth);
  const writtenLength = lineLength(smooth);
  const due = models[expected];
  if (!due || written.length === 0) {
    return { kind: "wrong" };
  }
  const dueMiss = miss(written, writtenLength, due);
  let best = { stroke: -1, miss: Infinity };
  for (let index = expected + 1; index < models.length; index++) {
    const value = miss(written, writtenLength, models[index]);
    if (value < best.miss) {
      best = { stroke: index, miss: value };
    }
  }
  if (Number.isFinite(dueMiss) && !(best.miss < dueMiss * OUT_OF_ORDER_MARGIN)) {
    return { kind: "correct" };
  }
  if (Number.isFinite(best.miss)) {
    return { kind: "out-of-order", stroke: best.stroke };
  }
  // A dot is too short to have a direction worth teaching.
  if (
    due.length > MIN_LENGTH &&
    Number.isFinite(miss([...written].reverse(), writtenLength, due))
  ) {
    return { kind: "reversed" };
  }
  return { kind: "wrong" };
}
