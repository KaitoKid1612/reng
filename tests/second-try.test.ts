import assert from "node:assert/strict";
import { test } from "node:test";

import { withSecondTry } from "../lib/second-try";

function failingReads(failures: number) {
  let calls = 0;
  return {
    read: () => {
      calls += 1;
      return calls <= failures ? Promise.reject(new Error(`try ${calls}`)) : Promise.resolve("ok");
    },
    countCalls: () => calls,
  };
}

test("a read that works is asked once", async () => {
  const { read, countCalls } = failingReads(0);
  assert.equal(await withSecondTry(read, 0), "ok");
  assert.equal(countCalls(), 1);
});

test("one lost request is asked again", async () => {
  const { read, countCalls } = failingReads(1);
  assert.equal(await withSecondTry(read, 0), "ok");
  assert.equal(countCalls(), 2);
});

test("two failures in a row are reported, not asked a third time", async () => {
  const { read, countCalls } = failingReads(2);
  await assert.rejects(withSecondTry(read, 0), /try 2/);
  assert.equal(countCalls(), 2);
});
