import "server-only";

import { z } from "zod";

import { findRegradedSubmissions, isTypedQuestion, toAcceptedVariant } from "@/lib/answer-variants";
import { latestSubmittedAttempt } from "@/lib/assignment";
import { listUserAttempts, loadAssignment, loadAssignmentItems } from "@/lib/server/assignments";
import { getTeacherClass } from "@/lib/server/classes";
import {
  callRpc,
  createServiceClient,
  selectOptional,
  selectRows,
  selectRowsIn,
  ServiceError,
} from "@/lib/server/supabase";

// Once for the attempts handed in so far, once for those handed in meanwhile.
const REGRADE_ROUNDS = 2;

export interface AcceptAnswerInput {
  classId: string;
  studentId: string;
  assignmentId: string;
  questionId: string;
}

// The accepted text is the learner's own latest answer, read here rather than sent by the page.
// Every submitted answer of the assignment that now grades correct is regraded with it.
export async function acceptAnswerVariant(teacherId: string, input: AcceptAnswerInput) {
  await getTeacherClass(teacherId, input.classId);
  const assignment = await loadAssignment(input.assignmentId);
  if (assignment.classId !== input.classId) {
    throw new ServiceError("not_found");
  }
  const question = (await loadAssignmentItems(assignment.id)).find(
    (item) => item.id === input.questionId,
  );
  if (!question || !isTypedQuestion(question)) {
    throw new ServiceError("not_typed");
  }
  const latest = latestSubmittedAttempt(await listUserAttempts(input.studentId, [assignment.id]));
  if (!latest) {
    throw new ServiceError("not_found");
  }
  const service = createServiceClient();
  const answer = await selectOptional(
    service
      .from("answers")
      .select("raw, is_correct")
      .eq("submission_id", latest.id)
      .eq("question_id", question.id)
      .maybeSingle(),
    z.object({ raw: z.unknown(), is_correct: z.boolean() }),
  );
  if (!answer || answer.is_correct) {
    throw new ServiceError("already_correct");
  }
  const variant = toAcceptedVariant(answer.raw);
  if (!variant) {
    throw new ServiceError("invalid_answer");
  }
  // Attempts handed in while this answer was being accepted were graded without it, so the list is
  // read again once it is accepted; from then on the database refuses grades that lack it.
  let regraded = 0;
  for (let round = 1; round <= REGRADE_ROUNDS; round += 1) {
    const submissionIds = findRegraded(
      question,
      variant,
      await listWrongAnswers(assignment.id, question.id),
    );
    if (round > 1 && !submissionIds.length) {
      break;
    }
    regraded += await callRpc(
      "accept_answer_variant",
      {
        p_teacher_id: teacherId,
        p_assignment_id: assignment.id,
        p_question_id: question.id,
        p_variant: variant,
        p_submission_ids: submissionIds,
      },
      z.number().int(),
    );
  }
  return { variant, regraded, isPractice: assignment.mode === "practice" };
}

async function listWrongAnswers(assignmentId: string, questionId: string) {
  const service = createServiceClient();
  const submissions = await selectRows(
    service
      .from("submissions")
      .select("id")
      .eq("assignment_id", assignmentId)
      .eq("status", "submitted")
      // A signal of its own keeps Next.js from handing the second read the first one's answer.
      .abortSignal(new AbortController().signal),
    z.object({ id: z.uuid() }),
  );
  return selectRowsIn(
    submissions.map((row) => row.id),
    (chunk) =>
      service
        .from("answers")
        .select("submission_id, raw")
        .in("submission_id", chunk)
        .eq("question_id", questionId)
        .eq("is_correct", false)
        .abortSignal(new AbortController().signal),
    z.object({ submission_id: z.uuid(), raw: z.unknown() }),
  );
}

function findRegraded(...input: Parameters<typeof findRegradedSubmissions>) {
  try {
    return findRegradedSubmissions(...input);
  } catch {
    throw new ServiceError("kanji_required");
  }
}
