import "server-only";

import { z } from "zod";

import { ADMIN_PAGE_SIZE } from "@/lib/admin-directory";
import { FEEDBACK_POLICIES, ASSIGNMENT_MODES } from "@/lib/assignment";
import {
  callReadRpc,
  callRpc,
  createServiceClient,
  selectOptional,
  selectRows,
  ServiceError,
} from "@/lib/server/supabase";

import type {
  AccountKind,
  AssignmentState,
  ClassState,
  DirectoryQuery,
} from "@/lib/admin-directory";

// Every list comes from one database function that checks the admin again, searches without accents
// and returns a page with the number of matches (migration 20261217120000).

const timestamp = z.iso.datetime({ offset: true });

const classSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  active: z.boolean(),
  self_study: z.boolean(),
  join_code: z.string(),
  teacher_id: z.uuid(),
  teacher_name: z.string(),
  member_count: z.number().int(),
  lesson_count: z.number().int(),
  assignment_count: z.number().int(),
  last_submitted_at: timestamp.nullable(),
});

const assignmentSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  mode: z.enum(ASSIGNMENT_MODES),
  status: z.enum(["published", "closed", "deleted"]),
  due_at: timestamp.nullable(),
  allow_late: z.boolean(),
  feedback_policy: z.enum(FEEDBACK_POLICIES),
  deleted_at: timestamp.nullable(),
  class_id: z.uuid(),
  class_name: z.string(),
  teacher_name: z.string(),
  submitted_count: z.number().int(),
  open_count: z.number().int(),
});

const accountSchema = z.object({
  id: z.uuid(),
  full_name: z.string(),
  email: z.string(),
  role: z.enum(["student", "teacher"]),
  created_at: timestamp,
  locked_at: timestamp.nullable(),
  is_admin: z.boolean(),
  class_count: z.number().int(),
  taught_count: z.number().int(),
  last_active_at: timestamp.nullable(),
});

export type AdminClass = z.infer<typeof classSchema>;
export type AdminAssignment = z.infer<typeof assignmentSchema>;
export type AdminAccount = z.infer<typeof accountSchema>;

function pageArgs({ query, page }: DirectoryQuery<string>) {
  return {
    p_query: query,
    p_limit: ADMIN_PAGE_SIZE,
    p_offset: (page - 1) * ADMIN_PAGE_SIZE,
  };
}

function pageOf<Row extends z.ZodType>(row: Row) {
  return z.object({ total: z.number().int(), rows: z.array(row) });
}

export async function listAdminClasses(adminId: string, query: DirectoryQuery<ClassState>) {
  return callReadRpc(
    "admin_list_classes",
    { p_admin_id: adminId, p_state: query.state, ...pageArgs(query) },
    pageOf(classSchema),
  );
}

export async function listAdminAssignments(
  adminId: string,
  query: DirectoryQuery<AssignmentState>,
  classId: string | null = null,
) {
  return callReadRpc(
    "admin_list_assignments",
    { p_admin_id: adminId, p_state: query.state, p_class_id: classId, ...pageArgs(query) },
    pageOf(assignmentSchema),
  );
}

export async function listAdminAccounts(adminId: string, query: DirectoryQuery<AccountKind>) {
  return callReadRpc(
    "admin_list_accounts",
    { p_admin_id: adminId, p_kind: query.state, ...pageArgs(query) },
    pageOf(accountSchema),
  );
}

const rosterSchema = z.array(
  z.object({
    user_id: z.uuid(),
    full_name: z.string(),
    email: z.string(),
    joined_at: timestamp,
    left_at: timestamp.nullable(),
  }),
);

/** One class with its current learners. Callers have checked that the viewer is an admin. */
export async function getAdminClass(classId: string) {
  if (!z.uuid().safeParse(classId).success) {
    throw new ServiceError("not_found");
  }
  const [row, roster] = await Promise.all([
    selectOptional(
      createServiceClient()
        .from("classes")
        .select(
          "id, name, active, self_study, join_code, join_enabled, created_at, teacher_id, teacher:profiles!classes_teacher_id_fkey(full_name)",
        )
        .eq("id", classId)
        .maybeSingle(),
      z.object({
        id: z.uuid(),
        name: z.string(),
        active: z.boolean(),
        self_study: z.boolean(),
        join_code: z.string(),
        join_enabled: z.boolean(),
        created_at: timestamp,
        teacher_id: z.uuid(),
        teacher: z.object({ full_name: z.string() }).nullable(),
      }),
    ),
    callReadRpc("class_roster", { p_class_id: classId }, rosterSchema),
  ]);
  if (!row) {
    throw new ServiceError("not_found");
  }
  return {
    ...row,
    members: roster.filter(
      (member) => member.left_at === null && (row.self_study || member.user_id !== row.teacher_id),
    ),
  };
}

const namedClassSchema = z.object({ id: z.uuid(), name: z.string(), active: z.boolean() });

/** One account with the classes it teaches and learns in. Callers have checked the admin. */
export async function getAdminAccount(userId: string) {
  if (!z.uuid().safeParse(userId).success) {
    throw new ServiceError("not_found");
  }
  const service = createServiceClient();
  const [profile, auth, taught, joined, admin] = await Promise.all([
    selectOptional(
      service
        .from("profiles")
        .select("full_name, role, created_at, locked_at")
        .eq("id", userId)
        .is("deleted_at", null)
        .maybeSingle(),
      z.object({
        full_name: z.string(),
        role: z.enum(["student", "teacher"]),
        created_at: timestamp,
        locked_at: timestamp.nullable(),
      }),
    ),
    service.auth.admin.getUserById(userId),
    selectRows(
      service
        .from("classes")
        .select("id, name, active")
        .eq("teacher_id", userId)
        .order("created_at", { ascending: false }),
      namedClassSchema,
    ),
    selectRows(
      service
        .from("enrollments")
        .select("joined_at, class:classes!inner(id, name, active, self_study)")
        .eq("user_id", userId)
        .is("left_at", null)
        .order("joined_at", { ascending: false }),
      z.object({
        joined_at: timestamp,
        class: namedClassSchema.extend({ self_study: z.boolean() }),
      }),
    ),
    selectOptional(
      service.from("platform_admins").select("user_id").eq("user_id", userId).maybeSingle(),
      z.object({ user_id: z.uuid() }),
    ),
  ]);
  if (!profile) {
    throw new ServiceError("not_found");
  }
  return {
    id: userId,
    fullName: profile.full_name,
    email: auth.data.user?.email ?? "",
    role: profile.role,
    createdAt: profile.created_at,
    lockedAt: profile.locked_at,
    lastSignInAt: auth.data.user?.last_sign_in_at ?? null,
    isAdmin: admin !== null,
    taught,
    joined: joined.map((row) => ({ ...row.class, joinedAt: row.joined_at })),
  };
}

export async function updateAdminClass(
  adminId: string,
  classId: string,
  changes: { name: string; active: boolean },
) {
  await callRpc(
    "admin_update_class",
    {
      p_admin_id: adminId,
      p_class_id: classId,
      p_name: changes.name,
      p_active: changes.active,
    },
    z.unknown(),
  );
}

export async function removeStudentAsAdmin(adminId: string, classId: string, userId: string) {
  await callRpc(
    "admin_remove_student",
    { p_admin_id: adminId, p_class_id: classId, p_user_id: userId },
    z.unknown(),
  );
}

export async function renameAccount(adminId: string, userId: string, name: string) {
  await callRpc(
    "admin_rename_account",
    { p_admin_id: adminId, p_user_id: userId, p_name: name },
    z.unknown(),
  );
}

export async function setAccountLock(adminId: string, userId: string, isLocked: boolean) {
  await callRpc(
    "admin_set_account_lock",
    { p_admin_id: adminId, p_user_id: userId, p_locked: isLocked },
    z.unknown(),
  );
}
