import assert from "node:assert/strict";
import { test } from "node:test";

import { ACCOUNT_MAX_AGE_MS, accountAfterFailure, shouldReadAccount } from "../lib/account-refresh";

const fresh = { hasAnswer: true, age: 1000 };

test("moving between ordinary pages reuses a recent account answer", () => {
  assert.equal(
    shouldReadAccount({ ...fresh, previousPathname: "/classes", pathname: "/review" }),
    false,
  );
});

test("the account is read when unknown or old", () => {
  assert.equal(
    shouldReadAccount({ ...fresh, hasAnswer: false, previousPathname: null, pathname: "/" }),
    true,
  );
  assert.equal(
    shouldReadAccount({
      hasAnswer: true,
      age: ACCOUNT_MAX_AGE_MS + 1,
      previousPathname: "/classes",
      pathname: "/review",
    }),
    true,
  );
});

test("the account is read around pages that can change it", () => {
  for (const [previousPathname, pathname] of [
    ["/sign-in", "/classes"],
    ["/sign-up/teacher", "/teach/start"],
    ["/settings/account", "/"],
    ["/classes", "/join-class"],
    ["/auth/callback", "/"],
  ]) {
    assert.equal(shouldReadAccount({ ...fresh, previousPathname, pathname }), true, pathname);
  }
  // A page whose name only starts like one of them is ordinary.
  assert.equal(
    shouldReadAccount({ ...fresh, previousPathname: "/settingsx", pathname: "/" }),
    false,
  );
});

test("a failed read keeps the person known so far and never invents a visitor", () => {
  const known = { name: "Lan" };
  assert.equal(accountAfterFailure(known, true), known);
  assert.equal(accountAfterFailure(null, true), null);
  assert.equal(accountAfterFailure(undefined, true), undefined);
  assert.equal(accountAfterFailure(undefined, false), null);
});
