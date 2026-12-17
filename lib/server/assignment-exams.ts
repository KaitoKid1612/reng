import "server-only";

import { z } from "zod";

import { JLPT_LEVELS } from "@/lib/jlpt";
import { createServiceClient, selectRowsIn } from "@/lib/server/supabase";

import type { JlptLevel } from "@/lib/jlpt";

export interface AssignmentExam {
  level: JlptLevel;
  timeLimitMinutes: number;
}

const examSettingsSchema = z.object({
  level: z.enum(JLPT_LEVELS),
  time_limit_minutes: z.number().int().positive(),
});
const examRowSchema = examSettingsSchema.extend({ assignment_id: z.uuid() });

/**
 * An assignment read with its mock exam settings in the same query, so a list of assignments does
 * not wait for a second one. Add EXAM_COLUMNS to the select and examColumnsSchema to the row.
 */
export const EXAM_COLUMNS = "assignment_exams(level, time_limit_minutes)";
export const examColumnsSchema = z.object({ assignment_exams: examSettingsSchema.nullable() });

export function toAssignmentExam(
  row: z.infer<typeof examColumnsSchema>["assignment_exams"],
): AssignmentExam | null {
  return row ? { level: row.level, timeLimitMinutes: row.time_limit_minutes } : null;
}

/**
 * The mock exam settings of these assignments. A failed read throws like any other: treating every
 * exam as an ordinary test would drop its timer and its listen-once rule and hide it from /exams.
 */
export async function listAssignmentExams(assignmentIds: readonly string[]) {
  const exams = new Map<string, AssignmentExam>();
  if (!assignmentIds.length) {
    return exams;
  }
  const rows = await selectRowsIn(
    assignmentIds,
    (chunk) =>
      createServiceClient()
        .from("assignment_exams")
        .select("assignment_id, level, time_limit_minutes")
        .in("assignment_id", chunk),
    examRowSchema,
  );
  for (const row of rows) {
    exams.set(row.assignment_id, { level: row.level, timeLimitMinutes: row.time_limit_minutes });
  }
  return exams;
}
