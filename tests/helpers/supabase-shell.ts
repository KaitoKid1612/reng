import { readdir, readFile } from "node:fs/promises";

import { PGlite } from "@electric-sql/pglite";

// The parts of a Supabase database the migrations rely on: the API roles, auth.users and
// auth.uid() reading the JWT subject that tests set with `set request.jwt.claim.sub`.
export const SUPABASE_SHELL_SQL = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users(
    id uuid primary key,
    email text,
    email_confirmed_at timestamptz,
    raw_user_meta_data jsonb default '{}'
  );
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
  $$;
  grant usage on schema public, auth to anon, authenticated, service_role;
`;

// Supabase grants the API roles everything on new public objects; a migration must revoke it.
export const SUPABASE_DEFAULT_PRIVILEGES_SQL = `
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
`;

export async function listMigrationFiles() {
  return (await readdir("supabase/migrations")).filter((file) => file.endsWith(".sql")).sort();
}

/** A fresh database with every migration applied in order. */
export async function createMigratedDatabase({ supabaseDefaults = false } = {}) {
  const db = new PGlite();
  await db.exec(SUPABASE_SHELL_SQL);
  if (supabaseDefaults) {
    await db.exec(SUPABASE_DEFAULT_PRIVILEGES_SQL);
  }
  for (const file of await listMigrationFiles()) {
    await db.exec(await readFile(`supabase/migrations/${file}`, "utf8"));
  }
  return db;
}
