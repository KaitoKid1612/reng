import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";

import { PGlite } from "@electric-sql/pglite";

const TEACHER = "00000000-0000-4000-8000-0000000000b1";
const LEARNER = "00000000-0000-4000-8000-0000000000b2";

const vocabulary = {
  id: "v1",
  type: "choice",
  prompt: "「学校」の読み方は？",
  options: ["がっこう", "がくこう"],
  multiple: false,
  answer: [0],
  explain: "学校: trường học.",
  points: 1,
  tags: ["文字・語彙"],
};
const grammar = {
  id: "g1",
  type: "choice",
  prompt: "わたしは 学生（　）。",
  options: ["です", "でした"],
  multiple: false,
  answer: [0],
  explain: "です: là.",
  points: 1,
  tags: ["文法"],
};

async function openDatabase() {
  const db = new PGlite();
  await db.exec(`
    create role anon nologin;
    create role authenticated nologin;
    create role service_role nologin bypassrls;
    create schema auth;
    create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz, raw_user_meta_data jsonb default '{}');
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
    $$;
    grant usage on schema public, auth to anon, authenticated, service_role;
  `);
  const files = (await readdir("supabase/migrations")).filter((file) => file.endsWith(".sql"));
  for (const file of files.sort()) {
    await db.exec(await readFile(`supabase/migrations/${file}`, "utf8"));
  }
  for (const id of [TEACHER, LEARNER]) {
    await db.query("insert into auth.users(id, email_confirmed_at) values ($1, now())", [id]);
  }
  await db.query("update public.profiles set role = 'teacher' where id = $1", [TEACHER]);
  return db;
}

test("a timed exam can be paused: the clock stops, saves are refused, resuming moves the start", async () => {
  const db = await openDatabase();
  const content = {
    schemaVersion: 1,
    vocab: [],
    grammar: [],
    slides: [{ id: "intro", type: "title", jp: "N5", vi: "Ôn N5" }],
    questions: [vocabulary, grammar],
  };
  const version = (
    await db.query<{ id: string }>(
      "select public.publish_lesson('n5-bank', $1, 0, 'Ôn N5', 'N5', 'Ngân hàng ôn', 1, 'n5', $2) as id",
      [TEACHER, content],
    )
  ).rows[0].id;
  const classId = (
    await db.query<{ id: string }>(
      "insert into public.classes(teacher_id, name, join_code) values ($1, 'N5', 'ABCDEFGH') returning id",
      [TEACHER],
    )
  ).rows[0].id;
  await db.query("select public.upsert_class_lesson($1, $2, 'n5-bank', $3, 1, now())", [
    TEACHER,
    classId,
    version,
  ]);
  await db.query("insert into public.enrollments(class_id, user_id) values ($1, $2)", [
    classId,
    LEARNER,
  ]);
  const regular = (
    await db.query<{ id: string }>(
      `insert into public.assignments(class_id, lesson_id, lesson_version_id, title, mode, due_at, feedback_policy)
       values ($1, 'n5-bank', $2, 'Kiểm tra thường', 'test', now() + interval '2 days', 'after_submit') returning id`,
      [classId, version],
    )
  ).rows[0].id;
  await db.query(
    "insert into public.assignment_items(assignment_id, question_id, position, question_snapshot) values ($1, 'v1', 1, $2)",
    [regular, vocabulary],
  );
  await db.query(
    "update public.assignments set status = 'published', published_at = now() where id = $1",
    [regular],
  );
  await db.exec("set role service_role");
  const examId = (
    await db.query<{ id: string }>(
      `select public.publish_jlpt_mock_exam($1, $2, 'n5-bank', 'Thi thử JLPT N5', 'N5', now() + interval '7 days', 90, 'after_submit', array['v1', 'g1']) as id`,
      [TEACHER, classId],
    )
  ).rows[0].id;

  const start = async (assignment: string) =>
    (
      await db.query<{ status: string; submission_id: string }>(
        "select * from public.start_attempt($1, $2)",
        [LEARNER, assignment],
      )
    ).rows[0];
  const statusOf = async (sql: string, id: string) =>
    (await db.query<{ status: string }>(sql, [LEARNER, id])).rows[0].status;
  const pause = (id: string) => statusOf("select * from public.pause_attempt($1, $2)", id);
  const resume = (id: string) => statusOf("select * from public.resume_attempt($1, $2)", id);
  const save = async (id: string, draft: Record<string, unknown> = { answers: {}, checked: [] }) =>
    (
      await db.query<{ status: string }>(
        "select * from public.save_attempt_draft($1, $2, (select draft_revision from public.submissions where id = $2), $3)",
        [LEARNER, id, draft],
      )
    ).rows[0].status;
  const row = async (id: string) =>
    (
      await db.query<{
        paused: boolean;
        revision: number;
        paused_seconds: number;
        started_shift_seconds: number;
        finished: string[] | null;
      }>(
        `select paused_at is not null as paused, draft_revision as revision,
           extract(epoch from paused_total)::float as paused_seconds,
           extract(epoch from (started_at - $2::timestamptz))::float as started_shift_seconds,
           (select array_agg(f order by o) from jsonb_array_elements_text(draft_answers -> 'finishedSections') with ordinality as t(f, o)) as finished
         from public.submissions where id = $1`,
        [id, startedAtOf.get(id)],
      )
    ).rows[0];
  const startedAtOf = new Map<string, string>();
  const remember = async (id: string) => {
    startedAtOf.set(
      id,
      (
        await db.query<{ at: string }>(
          "select started_at::text as at from public.submissions where id = $1",
          [id],
        )
      ).rows[0].at,
    );
  };
  // Time passing: the start and the pause move back, past the guard that keeps them fixed in the
  // app (a resume is the only change of started_at it allows).
  const age = async (id: string, minutes: number) => {
    await db.exec("reset role; alter table public.submissions disable trigger submission_guard");
    await db.query(
      `update public.submissions set started_at = started_at - make_interval(mins => $2),
         paused_at = paused_at - make_interval(mins => $2) where id = $1`,
      [id, minutes],
    );
    await db.exec(
      "alter table public.submissions enable trigger submission_guard; set role service_role",
    );
    await remember(id);
  };

  // Only a timed exam has a clock to stop.
  const regularAttempt = (await start(regular)).submission_id;
  assert.equal(await pause(regularAttempt), "not_exam");
  assert.equal(await resume(regularAttempt), "not_paused");

  const attempt = (await start(examId)).submission_id;
  await remember(attempt);
  assert.equal(await resume(attempt), "not_paused", "nothing to resume yet");
  assert.equal(await save(attempt, { answers: { v1: [0] }, checked: [] }), "saved");
  assert.equal(await pause(attempt), "paused");
  assert.equal(await pause(attempt), "paused", "pausing again changes nothing");
  assert.equal((await row(attempt)).paused, true);

  // A tab that still shows the questions can neither save nor hand in while the clock stands.
  assert.equal(await save(attempt, { answers: { v1: [1] }, checked: [] }), "paused");
  const handIn = async (id: string) =>
    (
      await db.query<{ status: string }>(
        "select * from public.submit_expired_attempt($1, (select draft_revision from public.submissions where id = $1), '[]'::jsonb, 0, 0, '{}'::jsonb, 'fsrs-test')",
        [id],
      )
    ).rows[0].status;
  assert.equal(
    (
      await db.query<{ status: string }>(
        "select * from public.submit_attempt($1, $2, 0, '{}'::jsonb, '[]'::jsonb, 0, 0, '{}'::jsonb, 'fsrs-test')",
        [LEARNER, attempt],
      )
    ).rows[0].status,
    "paused",
  );

  // Days pass while paused: the exam's own time limit does not run out.
  await age(attempt, 3 * 24 * 60);
  assert.deepEqual(
    (
      await db.query<{ submission_id: string }>("select * from public.list_expired_attempts(50)")
    ).rows.filter((item) => item.submission_id === attempt),
    [],
    "a paused attempt is not handed in for its time limit",
  );
  assert.equal(await handIn(attempt), "not_expired");

  // The start cannot be moved by anything but a resume.
  await assert.rejects(
    db.query("update public.submissions set started_at = now() where id = $1", [attempt]),
    /submission_immutable/,
  );
  await assert.rejects(
    db.query(
      "update public.submissions set started_at = started_at + interval '1 hour', paused_at = null where id = $1",
      [attempt],
    ),
    /submission_immutable/,
    "a start moved without the resume function is refused even with the pause cleared",
  );

  // A section handed in early before the pause moves along with the start.
  await db.exec("reset role");
  await db.query(
    "update public.submissions set draft_answers = draft_answers || $2::jsonb where id = $1",
    [attempt, { finishedSections: ["2026-12-03T01:00:00.000Z", "2026-12-03T01:20:30.250Z"] }],
  );
  await db.exec("set role service_role");
  const before = await row(attempt);
  await age(attempt, 20);
  assert.equal(await resume(attempt), "resumed");
  const resumed = await row(attempt);
  assert.equal(resumed.paused, false);
  assert.equal(resumed.revision, before.revision + 1, "the revision moves, so old tabs reload");
  // Paused for 3 days and 20 minutes (the test moved the pause back by that much): the start
  // moves by the time paused, and paused_total adds up to the same time.
  assert.ok(Math.abs(resumed.paused_seconds - (3 * 24 * 60 + 20) * 60) < 30);
  assert.ok(
    Math.abs(resumed.started_shift_seconds - resumed.paused_seconds) < 1,
    "started_at moved by exactly paused_total",
  );
  const shift = resumed.paused_seconds;
  assert.deepEqual(
    resumed.finished?.map((at) =>
      Math.round((Date.parse(at) - Date.parse("2026-12-03T01:00:00.000Z")) / 1000 - shift),
    ),
    [0, 1230],
    "finish times move by the same time and keep their distance",
  );
  assert.ok(
    resumed.finished?.every((at) => /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(at)),
    "and stay in the format the draft's schema reads",
  );
  assert.equal(await resume(attempt), "not_paused", "resuming twice changes nothing");

  // After the resume the attempt saves again and the clock is the old one plus the pause.
  assert.equal(await save(attempt, { answers: { v1: [0] }, checked: [] }), "saved");

  // The class deadline is real time: a paused attempt is handed in by it, at the deadline.
  assert.equal(await pause(attempt), "paused");
  await db.exec("reset role; alter table public.assignments disable trigger assignment_guard");
  await db.query("update public.assignments set due_at = now() - interval '1 hour' where id = $1", [
    examId,
  ]);
  await db.exec(
    "alter table public.assignments enable trigger assignment_guard; set role service_role",
  );
  assert.equal(await resume(attempt), "past_due", "a paused exam cannot go on after its deadline");
  assert.ok(
    (
      await db.query<{ submission_id: string }>("select * from public.list_expired_attempts(50)")
    ).rows.some((item) => item.submission_id === attempt),
  );
  assert.equal(await handIn(attempt), "invalid_results", "the hand-in checks its results");
  const results = [
    { question_id: "v1", raw: [0], is_correct: true, points_earned: 1 },
    { question_id: "g1", raw: null, is_correct: false, points_earned: 0 },
  ];
  assert.equal(
    (
      await db.query<{ status: string }>(
        "select * from public.submit_expired_attempt($1, (select draft_revision from public.submissions where id = $1), $2, 1, 2, '{}'::jsonb, 'fsrs-test')",
        [attempt, results],
      )
    ).rows[0].status,
    "submitted",
  );
  const submitted = (
    await db.query<{ at_deadline: boolean; late: boolean }>(
      "select s.submitted_at = a.due_at as at_deadline, s.is_late as late from public.submissions s join public.assignments a on a.id = s.assignment_id where s.id = $1",
      [attempt],
    )
  ).rows[0];
  assert.deepEqual(submitted, { at_deadline: true, late: false });
  assert.equal(await pause(attempt), "submitted");

  // Pausing in the minute after the limit is refused: the time is up.
  const timeUp = (
    await db.query<{ id: string }>(
      `select public.publish_jlpt_mock_exam($1, $2, 'n5-bank', 'Đề hai', 'N5', now() + interval '7 days', 30, 'after_submit', array['v1', 'g1']) as id`,
      [TEACHER, classId],
    )
  ).rows[0].id;
  const late = (await start(timeUp)).submission_id;
  await db.exec("reset role; alter table public.submissions disable trigger submission_guard");
  await db.query(
    "update public.submissions set started_at = now() - interval '30 minutes 20 seconds' where id = $1",
    [late],
  );
  await db.exec(
    "alter table public.submissions enable trigger submission_guard; set role service_role",
  );
  assert.equal(await pause(late), "past_due");
  await db.close();
});
