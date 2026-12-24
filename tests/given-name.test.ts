import assert from "node:assert/strict";
import { test } from "node:test";

import { givenName } from "@/lib/given-name";

test("a Vietnamese name is greeted by its last word, with or without tone marks", () => {
  assert.equal(givenName("Lê Viết Việt"), "Việt");
  assert.equal(givenName("Nguyễn Thị Hồng Nhung"), "Nhung");
  assert.equal(givenName("tran van long"), "long");
  assert.equal(givenName("Đỗ  Minh   Anh (N4 tối)"), "Anh");
});

test("a teacher's title stays in front of the given name", () => {
  assert.equal(givenName("Cô Nguyễn Thị Phương Thảo"), "Cô Thảo");
  assert.equal(givenName("Thầy Trần Minh"), "Thầy Minh");
  assert.equal(givenName("Cô Thảo"), "Cô Thảo");
});

test("a name in another order, or a single word, is kept whole", () => {
  assert.equal(givenName("Tanaka Yuki"), "Tanaka Yuki");
  assert.equal(givenName("Emma Wilson"), "Emma Wilson");
  assert.equal(givenName("Thảo"), "Thảo");
  assert.equal(givenName(" (N3) "), "(N3)");
});
