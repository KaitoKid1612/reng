import assert from "node:assert/strict";
import { test } from "node:test";

import { groupBySection } from "@/lib/question-map";

test("a mixed set gathers each part once, in the order the parts first appear", () => {
  assert.deepEqual(groupBySection(["Ngữ pháp", "Nghe", null, "Ngữ pháp", "Nghe", null]), [
    { label: "Ngữ pháp", positions: [0, 3] },
    { label: "Nghe", positions: [1, 4] },
    { label: null, positions: [2, 5] },
  ]);
});

test("a set in test order keeps its parts, and a set without parts is one group", () => {
  assert.deepEqual(groupBySection(["Chữ Hán", "Chữ Hán", "Nghe"]), [
    { label: "Chữ Hán", positions: [0, 1] },
    { label: "Nghe", positions: [2] },
  ]);
  assert.deepEqual(groupBySection([null, null]), [{ label: null, positions: [0, 1] }]);
  assert.deepEqual(groupBySection([]), []);
});
