// "Bắt đầu làm bài" refreshes the page into the attempt in place. On a phone the page's own heading
// fills the screen, so the runner brings the first question up, but only right after that press:
// someone who opens or reloads an attempt keeps the page where the browser put it.
let startedAssignmentId: string | null = null;

export function markAttemptStarted(assignmentId: string) {
  startedAssignmentId = assignmentId;
}

/** True once, for the attempt that was just started in this tab. */
export function takeAttemptStarted(assignmentId: string) {
  const isStarted = startedAssignmentId === assignmentId;
  startedAssignmentId = null;
  return isStarted;
}
