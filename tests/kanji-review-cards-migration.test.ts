import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";

import { PGlite } from "@electric-sql/pglite";

const LEARNER = "00000000-0000-4000-8000-0000000000c1";

// Migration 20261207090100: a first rating of a kanji flashcard starts its card, as a word's does;
// a mistake card is still made only by graded work.
test("a first kanji rating starts its review card and a retry is recognized", async () => {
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
  await db.query("insert into auth.users(id, email_confirmed_at) values ($1, now())", [LEARNER]);
  await db.exec("set role service_role");
  const review = (type: string, requestId: string, revision: number | null) =>
    db
      .query<{ status: string; revision: number | null }>(
        `select status, revision from public.record_review($1, $2, 'jlpt-kanji-n4', '朝', $3, $4, 3,
          null, '{}', now(), 0, false, 'ts-fsrs-5.4.2')`,
        [LEARNER, type, requestId, revision],
      )
      .then((result) => result.rows[0]);
  const first = "00000000-0000-4000-8000-0000000000d1";
  assert.deepEqual(await review("kanji", first, null), { status: "recorded", revision: 1 });
  assert.deepEqual(await review("kanji", first, null), { status: "duplicate", revision: 1 });
  assert.deepEqual(await review("kanji", "00000000-0000-4000-8000-0000000000d2", 1), {
    status: "recorded",
    revision: 2,
  });
  assert.deepEqual(await review("mistake", "00000000-0000-4000-8000-0000000000d3", null), {
    status: "not_found",
    revision: null,
  });
});
