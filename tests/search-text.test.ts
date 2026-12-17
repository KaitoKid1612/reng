import assert from "node:assert/strict";
import { test } from "node:test";

import { matchesSearch } from "../lib/search-text";

test("a search finds text without accents or case, with the words in any order", () => {
  assert.ok(matchesSearch("N3 · Bài 12 – Môi trường và thiên nhiên", "bai 12"));
  assert.ok(matchesSearch("N3 · Bài 12 – Môi trường và thiên nhiên", "thien nhien N3"));
  assert.ok(matchesSearch("Đồ vật quanh mình", "do vat"));
  assert.ok(matchesSearch("予定 よてい dự định", "よてい"));
  assert.ok(!matchesSearch("N3 · Bài 12", "bai 13"));
});

test("an empty search matches everything", () => {
  assert.ok(matchesSearch("Bài 1", "  "));
});
