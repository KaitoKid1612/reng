import assert from "node:assert/strict";
import { test } from "node:test";

import { ASSIGNMENT_STATES, directoryHref, parseDirectoryQuery } from "../lib/admin-directory";
import { describeAuditAction } from "../lib/admin-labels";
import {
  ASSIGNMENT_ACTIONS,
  assignmentChangesSchema,
  reopenWarning,
} from "../lib/assignment-management";

test("an admin list reads its filters from the address and ignores what it does not know", () => {
  assert.deepEqual(
    parseDirectoryQuery({ q: "  nguyên ", state: "deleted", page: "3" }, ASSIGNMENT_STATES),
    { query: "nguyên", state: "deleted", page: 3 },
  );
  assert.deepEqual(
    parseDirectoryQuery({ q: ["a", "b"], state: "draft", page: "-1" }, ASSIGNMENT_STATES),
    { query: "", state: "all", page: 1 },
  );
});

test("a list address keeps the search and leaves page one out", () => {
  assert.equal(
    directoryHref("/admin/classes", { query: "n3 tối", state: "active", page: 1 }),
    "/admin/classes?q=n3+t%E1%BB%91i&state=active",
  );
  assert.equal(
    directoryHref("/admin/classes", { query: "", state: "all", page: 2 }),
    "/admin/classes?state=all&page=2",
  );
});

test("reopening warns only when the deadline still keeps learners out", () => {
  const now = new Date("2026-12-17T05:00:00Z");
  assert.match(reopenWarning("2026-12-16T16:59:00Z", false, now) ?? "", /quá hạn/);
  assert.equal(reopenWarning("2026-12-16T16:59:00Z", true, now), null);
  assert.equal(reopenWarning("2026-12-18T16:59:00Z", false, now), null);
  assert.equal(reopenWarning(null, false, now), null);
});

test("every assignment change has a name in the activity log", () => {
  for (const action of ["updated", ...ASSIGNMENT_ACTIONS].map((name) => `assignment.${name}`)) {
    assert.notEqual(describeAuditAction(action), action);
  }
});

test("a changed assignment needs a name and a full deadline or none", () => {
  const changes = { title: " Luyện tập ", dueAt: null, allowLate: true };
  assert.equal(assignmentChangesSchema.parse(changes).title, "Luyện tập");
  assert.equal(assignmentChangesSchema.safeParse({ ...changes, title: " " }).success, false);
  assert.equal(
    assignmentChangesSchema.safeParse({ ...changes, dueAt: "2026-12-17" }).success,
    false,
  );
});
