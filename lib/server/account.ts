import "server-only";

import { redirect } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { z } from "zod";

import { signInErrorPath, signInPath } from "@/lib/auth-paths";
import { removeSignIn } from "@/lib/server/account-deletion";
import { createServiceClient, isClassroomConfigured, selectOptional } from "@/lib/server/supabase";
import { createSessionClient } from "@/lib/supabase-session";

export interface Account {
  id: string;
  email: string;
  fullName: string;
  role: "student" | "teacher";
}

const profileSchema = z.object({
  full_name: z.string(),
  role: z.enum(["student", "teacher"]),
  // Missing until migration 20261110111047 is applied; the page works either way.
  deleted_at: z.string().nullable().optional(),
  // Set by an admin (migration 20261217120000).
  locked_at: z.string().nullable().optional(),
});

// Identity comes from Supabase Auth; the role is read from profiles, never from user metadata.
const readSession = cache(async (): Promise<Account | "locked" | null> => {
  // Identity is per request: pages that read it must never be prerendered, even when the
  // build runs without Supabase configuration.
  await connection();
  if (!isClassroomConfigured()) {
    return null;
  }
  const client = await createSessionClient();
  if (!client) {
    return null;
  }
  // The token's signature is checked here without a network call, so the profile can be read while
  // Auth confirms the session is still open (a new password signs the other devices out). Every
  // page waits for one round trip instead of two.
  const { data: token } = await client.auth.getClaims();
  const userId = token?.claims.sub;
  if (!userId) {
    return null;
  }
  const [
    {
      data: { user },
    },
    profile,
  ] = await Promise.all([
    client.auth.getUser(),
    selectOptional(
      createServiceClient().from("profiles").select("*").eq("id", userId).maybeSingle(),
      profileSchema,
    ),
  ]);
  if (!user || user.id !== userId || !profile) {
    return null;
  }
  if (profile.deleted_at) {
    // A deleted account whose sign-in survived a failed step: finish it, then act signed out.
    await removeSignIn(user.id).catch((error: unknown) => {
      console.error("Finishing an account deletion failed", user.id, error);
    });
    return null;
  }
  if (profile.locked_at) {
    return "locked";
  }
  return { id: user.id, email: user.email ?? "", fullName: profile.full_name, role: profile.role };
});

/** The signed-in person; null for guests and for an account an admin has locked. */
export async function getCurrentAccount(): Promise<Account | null> {
  const session = await readSession();
  return session === "locked" ? null : session;
}

export async function requireAccount(nextPath: string) {
  const session = await readSession();
  if (session === "locked") {
    redirect(signInErrorPath("locked", ""));
  }
  if (!session) {
    redirect(signInPath(nextPath));
  }
  return session;
}

export async function requireTeacher(nextPath: string) {
  const account = await requireAccount(nextPath);
  if (account.role !== "teacher") {
    // A learner or a paused teacher lands on the start page, which explains how to begin teaching
    // or why teaching is paused. The role check runs before any lookup, so no ID is revealed.
    redirect("/teach/start");
  }
  return account;
}

export async function requireStudent(nextPath: string) {
  const account = await requireAccount(nextPath);
  return account;
}
