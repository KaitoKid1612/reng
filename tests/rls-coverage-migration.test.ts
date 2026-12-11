import assert from "node:assert/strict";
import { test } from "node:test";

import { createMigratedDatabase } from "./helpers/supabase-shell";

// The browser's Supabase client reads only these tables, each through its RLS policies; every
// other read and every write goes through the server with the service role. A new table or
// function is covered by this list only after a deliberate decision.
const AUTHENTICATED_SELECT = [
  "answers",
  "assignment_items",
  "assignments",
  "class_lessons",
  "classes",
  "enrollments",
  "learning_history_archives",
  "lesson_progress",
  "lesson_versions",
  "lessons",
  "notification_preferences",
  "profiles",
  "review_events",
  "srs_cards",
  "submissions",
  "teacher_accounts",
];
// Column writes the client may make: a person renames themselves, nothing else.
const AUTHENTICATED_COLUMN_WRITES = ["profiles.full_name UPDATE"];
// Helpers the RLS policies call, so the authenticated role must be able to run them.
const AUTHENTICATED_FUNCTIONS = ["teaches_assignment", "teaches_class"];

test("every table has RLS and the API roles get only the listed grants, as on Supabase", async () => {
  // Supabase grants anon and authenticated everything on new public objects by default; the
  // database here does the same, so a migration that forgets its revoke fails this test.
  const db = await createMigratedDatabase({ supabaseDefaults: true });
  const rows = async <Row>(sql: string) => (await db.query<Row>(sql)).rows;

  const withoutRls = await rows<{ relname: string }>(`
    select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relrowsecurity
    order by 1`);
  assert.deepEqual(withoutRls, []);

  const views = await rows<{ relname: string }>(`
    select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('v', 'm') order by 1`);
  assert.deepEqual(views, [], "a view bypasses RLS unless it is security_invoker");

  const tableGrants = await rows<{ grant: string }>(`
    select table_name || ' ' || grantee || ' ' || privilege_type as grant
    from information_schema.role_table_grants
    where table_schema = 'public' and grantee in ('anon', 'authenticated')
    order by 1`);
  assert.deepEqual(
    tableGrants.map((row) => row.grant),
    AUTHENTICATED_SELECT.map((table) => `${table} authenticated SELECT`),
  );

  const columnWrites = await rows<{ grant: string }>(`
    select table_name || '.' || column_name || ' ' || privilege_type as grant
    from information_schema.column_privileges
    where table_schema = 'public' and grantee = 'authenticated' and privilege_type <> 'SELECT'
    union all
    select table_name || '.' || column_name || ' ' || privilege_type
    from information_schema.column_privileges
    where table_schema = 'public' and grantee = 'anon'
    order by 1`);
  assert.deepEqual(
    columnWrites.map((row) => row.grant),
    AUTHENTICATED_COLUMN_WRITES,
  );

  const callable = await rows<{ proname: string; rolname: string }>(`
    select p.proname, r.rolname
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    cross join (values ('anon'), ('authenticated')) as r(rolname)
    where n.nspname = 'public' and has_function_privilege(r.rolname, p.oid, 'execute')
    order by 1, 2`);
  assert.deepEqual(
    callable,
    AUTHENTICATED_FUNCTIONS.map((proname) => ({ proname, rolname: "authenticated" })),
  );
});
