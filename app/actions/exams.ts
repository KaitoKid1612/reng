"use server";

import { redirect } from "next/navigation";

import { getCurrentAccount } from "@/lib/server/account";
import { openExamFromLibrary, reopenExam } from "@/lib/server/exam-center";
import { ServiceError } from "@/lib/server/supabase";
import { addWholeTestToClass } from "@/lib/server/whole-tests";

const KNOWN_ERRORS = new Set([
  "already_open",
  "no_exam_questions",
  "not_found",
  "not_japanese",
  "invalid_items",
  "official_level",
  "already_added",
  "test_archived",
  "quota_exceeded",
]);

/**
 * "Mở đề" in the exam library: the class owner opens an official test, a fixed Reng exam or the
 * next exam composed from a bank.
 */
export async function openLibraryExamAction(formData: FormData) {
  const account = await getCurrentAccount();
  const classId = String(formData.get("classId") ?? "");
  const lessonId = String(formData.get("lessonId") ?? "");
  const examSetId = String(formData.get("examSetId") ?? "") || null;
  if (account?.role !== "teacher") {
    redirect("/exams?error=not_found");
  }
  let assignmentId: string;
  try {
    ({ assignmentId } = await openExamFromLibrary(
      account.id,
      classId,
      lessonId,
      new Date(),
      examSetId,
    ));
  } catch (error) {
    const code =
      error instanceof ServiceError && KNOWN_ERRORS.has(error.code) ? error.code : "failed";
    redirect(`/exams?class=${encodeURIComponent(classId)}&error=${code}`);
  }
  // Its tab opens with the notice and the new, highlighted row.
  redirect(`/exams?class=${classId}&opened=${assignmentId}`);
}

/**
 * "Mở lại" in a class's opened exams: the class owner gives the same exam once more, so a learner
 * can take it again; the earlier attempt and its results stay.
 */
export async function reopenExamAction(formData: FormData) {
  const account = await getCurrentAccount();
  const assignmentId = String(formData.get("assignmentId") ?? "");
  if (account?.role !== "teacher") {
    redirect("/exams?error=not_found");
  }
  let reopened: { assignmentId: string; classId: string };
  try {
    reopened = await reopenExam(account.id, assignmentId, new Date());
  } catch (error) {
    const code =
      error instanceof ServiceError && KNOWN_ERRORS.has(error.code) ? error.code : "failed";
    redirect(`/exams?error=${code}`);
  }
  redirect(`/exams?class=${reopened.classId}&opened=${reopened.assignmentId}`);
}

/**
 * "Thêm vào thư viện": the class owner adds a whole JLPT test that ships with Reng to the class's
 * exam library, where "Mở đề này" then opens it.
 */
export async function addWholeTestAction(formData: FormData) {
  const account = await getCurrentAccount();
  const classId = String(formData.get("classId") ?? "");
  const setId = String(formData.get("setId") ?? "");
  if (account?.role !== "teacher") {
    redirect("/exams?error=not_found");
  }
  try {
    await addWholeTestToClass(account.id, classId, setId, new Date());
  } catch (error) {
    const code =
      error instanceof ServiceError && KNOWN_ERRORS.has(error.code) ? error.code : "failed";
    redirect(`/exams?class=${encodeURIComponent(classId)}&error=${code}`);
  }
  redirect(`/exams?class=${classId}&added=${encodeURIComponent(setId)}`);
}
