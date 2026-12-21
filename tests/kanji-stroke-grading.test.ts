import assert from "node:assert/strict";
import { test } from "node:test";

import strokesFile from "@/content/kanji/strokes.json";
import {
  gradeStroke,
  lineLength,
  modelStrokes,
  pathPoints,
  resample,
  smoothLine,
} from "@/lib/kanji-stroke-grading";
import { parseKanjiStrokes } from "@/lib/kanji-vg-schema";

import type { Point } from "@/lib/kanji-stroke-grading";

const file = parseKanjiStrokes(strokesFile);

// A repeatable wobble, so the "hand-written" strokes are the same on every run.
function wobble(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state / 2147483647) * 2 - 1;
  };
}

// The model stroke as a learner writes it: a little smaller or larger, shifted, with a shaky hand.
function handWritten(path: string, scale: number, dx: number, dy: number, random: () => number) {
  return pathPoints(path).map((point) => ({
    x: 54.5 + (point.x - 54.5) * scale + dx + random() * 1.5,
    y: 54.5 + (point.y - 54.5) * scale + dy + random() * 1.5,
  }));
}

test("Paths are followed through relative, absolute and smooth curves", () => {
  const points = pathPoints("M10,10c0,0 10,0 10,0s10,0 10,0C30,10 30,20 30,20");
  assert.deepEqual(points[0], { x: 10, y: 10 });
  assert.deepEqual(points.at(-1), { x: 30, y: 20 });
  assert.ok(Math.abs(lineLength(points) - 30) < 0.5);
  const even = resample(points, 5);
  assert.equal(even.length, 5);
  assert.deepEqual(even[0], { x: 10, y: 10 });
  assert.deepEqual(even[4], { x: 30, y: 20 });
});

test("A shaking hand does not make a short stroke look long", () => {
  const random = wobble(3);
  const shaky: Point[] = Array.from({ length: 40 }, (_, index) => ({
    x: 20 + index * 0.25 + random(),
    y: 50 + random(),
  }));
  assert.ok(lineLength(shaky) > 30);
  assert.ok(lineLength(smoothLine(shaky)) < 16);
});

test("Every model stroke of every kanji passes as itself, written neatly or by hand", () => {
  const random = wobble(7);
  let written = 0;
  let passed = 0;
  for (const [character, strokes] of Object.entries(file.strokes)) {
    const models = modelStrokes(strokes);
    strokes.forEach((stroke, index) => {
      assert.equal(gradeStroke(pathPoints(stroke), models, index).kind, "correct", character);
      for (const [scale, dx, dy] of [
        [0.9, 4, 3],
        [1.08, -4, -2],
        [0.95, 2, -5],
      ]) {
        written++;
        if (
          gradeStroke(handWritten(stroke, scale, dx, dy, random), models, index).kind === "correct"
        ) {
          passed++;
        }
      }
    });
  }
  // Measured 08/12/2026: 16 774 of 16 794; a few small strokes in crowded kanji miss when shifted.
  assert.ok(passed / written > 0.995, `${passed}/${written}`);
});

test("Writing a later stroke first is called out of order, never accepted", () => {
  for (const [character, strokes] of Object.entries(file.strokes)) {
    const models = modelStrokes(strokes);
    for (let index = 0; index + 1 < strokes.length; index++) {
      const grade = gradeStroke(pathPoints(strokes[index + 1]), models, index);
      assert.notEqual(grade.kind, "correct", `${character} ${index + 1}`);
    }
  }
  // 三: writing the bottom bar first.
  const three = file.strokes["三"];
  assert.deepEqual(gradeStroke(pathPoints(three[2]), modelStrokes(three), 0), {
    kind: "out-of-order",
    stroke: 2,
  });
});

test("A stroke written backwards, or somewhere else, is not accepted", () => {
  const strokes = file.strokes["口"];
  const models = modelStrokes(strokes);
  assert.equal(gradeStroke([...pathPoints(strokes[0])].reverse(), models, 0).kind, "reversed");
  const elsewhere = pathPoints(strokes[0]).map((point) => ({ x: point.x + 40, y: point.y }));
  assert.equal(gradeStroke(elsewhere, models, 0).kind, "wrong");
  assert.equal(gradeStroke([{ x: 54, y: 54 }], models, 0).kind, "wrong");
  assert.equal(gradeStroke(pathPoints(strokes[0]), models, 3).kind, "wrong");
});
