import assert from "node:assert/strict";
import { test } from "node:test";

import { createMigratedDatabase } from "./helpers/supabase-shell";

const TEACHER = "00000000-0000-4000-8000-0000000000a1";
const LEARNER = "00000000-0000-4000-8000-0000000000a2";
const ADMIN = "00000000-0000-4000-8000-0000000000a3";
const STRANGER = "00000000-0000-4000-8000-0000000000a4";

const PEOPLE = [
  [TEACHER, "Cô Lan"],
  [LEARNER, "Nguyễn Đình Nguyên"],
  [ADMIN, "Quản trị"],
  [STRANGER, "Thầy khác"],
] as const;

const content = {
  schemaVersion: 1,
  vocab: [],
  grammar: [],
  slides: [{ id: "s1", type: "title", jp: "第1課", vi: "Bài 1" }],
  questions: [
    {
      id: "q1",
      type: "choice",
      prompt: "Câu q1.",
      options: ["A", "B"],
      answer: [0],
      multiple: false,
      points: 1,
      tags: ["kanji-reading"],
      explain: "A đúng.",
    },
  ],
};

async function openClassroom() {
  const db = await createMigratedDatabase();
  async function one<Row>(sql: string, params: unknown[] = []) {
    const result = await db.query<Row>(sql, params);
    assert.equal(result.rows.length, 1, sql);
    return result.rows[0];
  }
  for (const [id, name] of PEOPLE) {
    await db.query(
      "insert into auth.users(id, email, email_confirmed_at, raw_user_meta_data) values ($1, $2, now(), $3)",
      [id, `${id.slice(-2)}@example.test`, { full_name: name }],
    );
  }
  await db.query("update public.profiles set role = 'teacher' where id = any($1)", [
    [TEACHER, STRANGER],
  ]);
  await db.query("insert into public.platform_admins(user_id) values ($1)", [ADMIN]);
  await db.exec("set role service_role");
  const version = await one<{ id: string }>(
    "select public.publish_lesson('bank', $1, 0, 'Ngân hàng', '', '', 1, 'n5', $2) as id",
    [TEACHER, content],
  );
  const classRow = await one<{ id: string }>(
    "insert into public.classes(teacher_id, name, join_code) values ($1, 'Lớp N5 tối', 'ABCDEFGH') returning id",
    [TEACHER],
  );
  await db.query("select * from public.join_class($1, 'ABCDEFGH')", [LEARNER]);
  await db.query(
    "select public.upsert_class_lesson($1, $2, 'bank', $3, 1, now() - interval '1 s')",
    [TEACHER, classRow.id, version.id],
  );
  const assignment = await one<{ id: string }>(
    "select public.publish_assignment($1, $2, 'bank', 'Luyện tập 1', 'practice', $3, true, 70, 2, 'after_submit', $4, null) as id",
    [TEACHER, classRow.id, new Date(Date.now() + 3_600_000), ["q1"]],
  );
  const read = () =>
    one<{ title: string; status: string; due_at: Date | null; deleted_at: Date | null }>(
      "select title, status, due_at, deleted_at from public.assignments where id = $1",
      [assignment.id],
    );
  const manage = (actor: string, action: string) =>
    db.query("select public.manage_assignment($1, $2, $3)", [actor, assignment.id, action]);
  const update = (actor: string, title: string, dueAt: Date | null, allowLate = true) =>
    one<{ result: string }>("select public.update_assignment($1, $2, $3, $4, $5) as result", [
      actor,
      assignment.id,
      title,
      dueAt,
      allowLate,
    ]);
  return { db, one, classId: classRow.id, assignmentId: assignment.id, read, manage, update };
}

test("a teacher renames an assignment and moves its deadline; work handed in before it is not late", async () => {
  const { db, one, assignmentId, read, update } = await openClassroom();
  try {
    const started = await one<{ submission_id: string }>(
      "select * from public.start_attempt($1, $2)",
      [LEARNER, assignmentId],
    );
    await db.exec("reset role");
    // Handed in after the first deadline, inside the second one.
    await db.exec("set session_replication_role = replica");
    await db.query("update public.assignments set due_at = now() - interval '2 h' where id = $1", [
      assignmentId,
    ]);
    await db.query(
      "update public.submissions set status = 'submitted', submitted_at = now() - interval '1 h', is_late = true, score = 1, max_score = 1, passed = true where id = $1",
      [started.submission_id],
    );
    await db.exec("set session_replication_role = origin; set role service_role");

    const tomorrow = new Date(Date.now() + 86_400_000);
    assert.equal((await update(TEACHER, "  Ôn bài 1  ", tomorrow)).result, "updated");
    assert.deepEqual([(await read()).title, (await read()).due_at], ["Ôn bài 1", tomorrow]);
    assert.equal((await update(TEACHER, "Ôn bài 1", tomorrow)).result, "unchanged");
    const late = await one<{ is_late: boolean }>(
      "select is_late from public.submissions where id = $1",
      [started.submission_id],
    );
    assert.equal(late.is_late, false);

    await assert.rejects(update(TEACHER, "Ôn bài 1", new Date(Date.now() - 60_000)), /due_in_past/);
    await assert.rejects(update(TEACHER, " ", tomorrow), /invalid_input/);
    await assert.rejects(update(STRANGER, "Của tôi", tomorrow), /assignment_not_found/);
    await assert.rejects(update(LEARNER, "Của tôi", tomorrow), /assignment_not_found/);
    // Only these functions may change an assignment that was given.
    await assert.rejects(
      db.query("update public.assignments set due_at = now() where id = $1", [assignmentId]),
      /assignment_immutable/,
    );
  } finally {
    await db.close();
  }
});

test("a deleted assignment keeps its work in the trash and comes back as it was", async () => {
  const { db, one, assignmentId, read, manage, update } = await openClassroom();
  try {
    const started = await one<{ submission_id: string }>(
      "select * from public.start_attempt($1, $2)",
      [LEARNER, assignmentId],
    );
    await assert.rejects(manage(STRANGER, "delete"), /assignment_not_found/);
    await manage(TEACHER, "close");
    await manage(TEACHER, "delete");
    assert.equal((await read()).status, "deleted");
    assert.ok((await read()).deleted_at);
    await assert.rejects(manage(TEACHER, "delete"), /assignment_state_changed/);
    await assert.rejects(update(TEACHER, "Tên mới", null), /assignment_not_found/);
    const work = await one<{ count: number }>(
      "select count(*)::int as count from public.submissions where id = $1",
      [started.submission_id],
    );
    assert.equal(work.count, 1);
    const submitted = await one<{ status: string }>(
      "select * from public.submit_attempt($1, $2, 0, '{}', '[]', 0, 1, '{}', 'ts-fsrs-5.4.2')",
      [LEARNER, started.submission_id],
    );
    assert.equal(submitted.status, "closed");

    // Closed before, so closed again.
    await manage(ADMIN, "restore");
    assert.deepEqual([(await read()).status, (await read()).deleted_at], ["closed", null]);
    await manage(ADMIN, "reopen");
    assert.equal((await read()).status, "published");
    const log = await db.query<{ action: string; actor_id: string }>(
      "select action, actor_id from public.audit_events where resource_id = $1 and action <> 'assignment.published' order by created_at",
      [assignmentId],
    );
    assert.deepEqual(
      log.rows.map((row) => [row.action, row.actor_id === ADMIN]),
      [
        ["assignment.close", false],
        ["assignment.delete", false],
        ["assignment.restore", true],
        ["assignment.reopen", true],
      ],
    );
  } finally {
    await db.close();
  }
});

test("admin lists are searched without accents and counted, and closed to everyone else", async () => {
  const { db, one, classId, assignmentId, manage } = await openClassroom();
  interface Page {
    page: { total: number; rows: Record<string, unknown>[] };
  }
  const accounts = async (query: string, kind = "all", limit = 10, offset = 0) =>
    (
      await one<Page>("select public.admin_list_accounts($1, $2, $3, $4, $5) as page", [
        ADMIN,
        query,
        kind,
        limit,
        offset,
      ])
    ).page;
  const assignments = async (state: string, inClass: string | null = null) =>
    (
      await one<Page>("select public.admin_list_assignments($1, 'luyen', $2, $3, 10, 0) as page", [
        ADMIN,
        state,
        inClass,
      ])
    ).page;
  try {
    const found = await accounts("nguyen dinh");
    assert.deepEqual([found.total, found.rows[0].id, found.rows[0].class_count], [1, LEARNER, 1]);
    // Every word, in any order; the email counts too.
    assert.equal((await accounts("example a2 nguyên")).total, 1);
    assert.equal((await accounts("khong co ai")).total, 0);
    const second = await accounts("", "all", 3, 3);
    assert.deepEqual([second.total, second.rows.length], [4, 1]);
    assert.equal((await accounts("", "teacher")).total, 2);

    const classes = await one<Page>(
      "select public.admin_list_classes($1, 'lan toi', 'active', 10, 0) as page",
      [ADMIN],
    );
    assert.deepEqual(
      [
        classes.page.total,
        classes.page.rows[0].member_count,
        classes.page.rows[0].assignment_count,
      ],
      [1, 1, 1],
    );
    assert.equal((await assignments("all", classId)).rows[0].id, assignmentId);
    await manage(ADMIN, "delete");
    assert.equal((await assignments("all")).total, 0);
    assert.equal((await assignments("deleted")).total, 1);

    for (const sql of [
      "select public.admin_list_accounts($1, '', 'all', 10, 0)",
      "select public.admin_list_classes($1, '', 'all', 10, 0)",
      "select public.admin_list_assignments($1, '', 'all', null, 10, 0)",
      `select public.admin_update_class($1, '${classId}', 'X', true)`,
      `select public.admin_remove_student($1, '${classId}', '${LEARNER}')`,
      `select public.admin_rename_account($1, '${LEARNER}', 'X')`,
      `select public.admin_set_account_lock($1, '${LEARNER}', true)`,
    ]) {
      await assert.rejects(db.query(sql, [TEACHER]), /reng:not_found/, sql);
    }
    for (const role of ["anon", "authenticated"]) {
      await db.exec(`set role ${role}`);
      await assert.rejects(
        db.query("select public.admin_list_accounts($1, '', 'all', 10, 0)", [ADMIN]),
        /permission denied/,
      );
      await db.exec("reset role");
    }
  } finally {
    await db.close();
  }
});

test("an admin renames and archives a class, takes a learner out, and locks an account", async () => {
  const { db, one, classId } = await openClassroom();
  try {
    await db.query("select public.admin_update_class($1, $2, 'Lớp N5 sáng', false)", [
      ADMIN,
      classId,
    ]);
    assert.deepEqual(
      await one("select name, active from public.classes where id = $1", [classId]),
      { name: "Lớp N5 sáng", active: false },
    );
    await db.query("select public.admin_remove_student($1, $2, $3)", [ADMIN, classId, LEARNER]);
    await assert.rejects(
      db.query("select public.admin_remove_student($1, $2, $3)", [ADMIN, classId, LEARNER]),
      /not_member/,
    );
    await db.query("select public.admin_rename_account($1, $2, ' Nguyên ')", [ADMIN, LEARNER]);
    await db.query("select public.admin_set_account_lock($1, $2, true)", [ADMIN, LEARNER]);
    const locked = await one<{ full_name: string; locked: boolean }>(
      "select full_name, locked_at is not null as locked from public.profiles where id = $1",
      [LEARNER],
    );
    assert.deepEqual(locked, { full_name: "Nguyên", locked: true });
    await db.query("select public.admin_set_account_lock($1, $2, false)", [ADMIN, LEARNER]);
    // Nobody locks an admin out, themselves included.
    await assert.rejects(
      db.query("select public.admin_set_account_lock($1, $1, true)", [ADMIN]),
      /admin_account/,
    );
    const log = await db.query<{ action: string }>(
      "select action from public.audit_events where actor_id = $1 order by action",
      [ADMIN],
    );
    assert.deepEqual(
      log.rows.map((row) => row.action),
      [
        "admin.account.locked",
        "admin.account.renamed",
        "admin.account.unlocked",
        "admin.class.archived",
        "admin.class.renamed",
        "admin.student.removed",
      ],
    );
  } finally {
    await db.close();
  }
});
