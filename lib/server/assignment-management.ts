import "server-only";

import { z } from "zod";

import { callRpc, createServiceClient, selectRows } from "@/lib/server/supabase";

import type { AssignmentAction, AssignmentChanges } from "@/lib/assignment-management";

// The database checks the caller: the class's teacher or a platform admin (can_manage_class), so
// the class page and the admin pages share these.

export async function updateAssignment(
  actorId: string,
  assignmentId: string,
  changes: AssignmentChanges,
) {
  return callRpc(
    "update_assignment",
    {
      p_actor_id: actorId,
      p_assignment_id: assignmentId,
      p_title: changes.title,
      p_due_at: changes.dueAt,
      p_allow_late: changes.allowLate,
    },
    z.enum(["updated", "unchanged"]),
  );
}

export async function manageAssignment(
  actorId: string,
  assignmentId: string,
  action: AssignmentAction,
) {
  await callRpc(
    "manage_assignment",
    { p_actor_id: actorId, p_assignment_id: assignmentId, p_action: action },
    z.unknown(),
  );
}

export interface TrashedAssignment {
  id: string;
  title: string;
  deletedAt: string;
}

/** A class's trash, newest first. The caller has checked that the class is theirs. */
export async function listTrashedAssignments(classId: string): Promise<TrashedAssignment[]> {
  const rows = await selectRows(
    createServiceClient()
      .from("assignments")
      .select("id, title, deleted_at")
      .eq("class_id", classId)
      .eq("status", "deleted")
      .order("deleted_at", { ascending: false })
      .limit(200),
    z.object({ id: z.uuid(), title: z.string(), deleted_at: z.iso.datetime({ offset: true }) }),
  );
  return rows.map((row) => ({ id: row.id, title: row.title, deletedAt: row.deleted_at }));
}
