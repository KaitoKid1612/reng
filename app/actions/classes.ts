"use server";

import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { classScheduleSchema } from "@/lib/class-schedule";
import {
  classSessionInputSchema,
  isFutureSession,
  sessionAttendanceInputSchema,
} from "@/lib/class-sessions";
import { classSettingsSchema } from "@/lib/class-settings";
import {
  MAX_DAILY_PRACTICE_SIZE,
  MIN_DAILY_PRACTICE_SIZE,
  toVietnamDate,
} from "@/lib/daily-practice";
import { signInPath } from "@/lib/auth-paths";
import { DAILY_FORMATS } from "@/lib/jlpt-parts";
import { isJoinCode, normalizeJoinCode, UNKNOWN_JOIN_CODE } from "@/lib/join-code";
import { getCurrentAccount } from "@/lib/server/account";
import { acceptAnswerVariant } from "@/lib/server/answer-variants";
import { closeAssignment, publishAssignment } from "@/lib/server/assignments";
import { publishJlptExam, publishJlptExamSchema } from "@/lib/server/jlpt-exams";
import { saveClassSchedule } from "@/lib/server/class-schedule";
import { pinLatestVersion, removeClassLesson, setLessonArchived } from "@/lib/server/lesson-usage";
import {
  deleteClassSession,
  recordClassSession,
  saveSessionAttendance,
} from "@/lib/server/class-sessions";
import { createTodayPractice, setDailyPractice } from "@/lib/server/daily-practice";
import {
  createClass,
  joinClass,
  leaveClass,
  removeClassMember,
  rotateJoinCode,
  setClassLesson,
  setJoinEnabled,
  updateClassSettings,
} from "@/lib/server/classes";
import { addStarterCourseToClass } from "@/lib/server/starter-courses";
import { ServiceError } from "@/lib/server/supabase";

import type { PublishAssignmentInput } from "@/lib/server/assignments";

export interface ActionState {
  error?: string;
  notice?: string;
  /** What was typed, so a form shows it again after React clears it. */
  values?: Record<string, string>;
}

const GENERIC_ERROR = "Chưa lưu được thay đổi. Bạn thử lại nhé.";

const CLASS_FIELDS = ["name", "capacity", "meetingUrl", "languageTag", "passScore"];
const SESSION_FIELDS = ["taughtOn", "lessonId", "slideReached", "notes"];

// React clears a form after its action; an error returns what was typed so nothing is retyped.
function typedValues(formData: FormData, names: readonly string[]) {
  return Object.fromEntries(names.map((name) => [name, readField(formData, name)]));
}

const ERROR_MESSAGES: Record<string, string> = {
  not_found: "Không tìm thấy lớp hoặc bài này trong tài khoản của bạn.",
  revision_conflict: "Cài đặt lớp đã đổi ở tab khác. Tải lại trang trước khi sửa tiếp.",
  capacity_below_members: "Số học viên tối đa không được ít hơn số học viên đang trong lớp.",
  class_not_found: "Không tìm thấy lớp đang hoạt động của bạn.",
  lesson_not_found: "Bài học không thuộc tài khoản của bạn hoặc đã lưu trữ.",
  version_not_found: "Phiên bản không thuộc bài học đã chọn.",
  order_taken: "Thứ tự này đã có bài khác trong lớp. Chọn số khác.",
  duplicate: "Thứ tự này đã có bài khác trong lớp. Chọn số khác.",
  lesson_not_in_class: "Thêm bài học vào lớp trước khi giao bài.",
  due_in_past: "Hạn nộp phải ở sau thời điểm hiện tại.",
  invalid_items: "Chọn ít nhất một câu hỏi hợp lệ (tối đa 70 câu).",
  assignment_not_found: "Bài giao không còn mở để đóng.",
  not_typed: "Chỉ chấp nhận thêm được câu trả lời gõ chữ (câu điền, nghe gõ, chính tả).",
  already_correct: "Câu trả lời này đã được tính đúng.",
  invalid_answer: "Câu trả lời trống hoặc quá dài nên không chấp nhận thêm được.",
  kanji_required: "Câu này bắt buộc viết kanji nên không nhận câu trả lời thiếu kanji.",
  not_member: "Học viên này không còn trong lớp.",
};

function readField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function describeError(error: unknown) {
  if (error instanceof ServiceError) {
    return ERROR_MESSAGES[error.code] ?? GENERIC_ERROR;
  }
  if (error instanceof z.ZodError) {
    if (error.issues.some((issue) => issue.path[0] === "meetingUrl")) {
      return "Link Google Meet cần có dạng https://meet.google.com/abc-defg-hij.";
    }
    return "Thông tin chưa hợp lệ. Kiểm tra lại các ô đã nhập.";
  }
  return GENERIC_ERROR;
}

async function requireTeacherAction() {
  const account = await getCurrentAccount();
  return account?.role === "teacher" ? account : null;
}

const JOIN_MESSAGES: Record<string, string> = {
  invalid_code: UNKNOWN_JOIN_CODE,
  rate_limited: "Bạn đã nhập sai nhiều lần. Đợi 15 phút rồi thử lại.",
  not_found: "Không tìm thấy tài khoản đang hoạt động.",
  class_full: "Lớp đã đủ số học viên. Liên hệ giáo viên để được hỗ trợ.",
  own_class:
    "Đây là lớp bạn đang dạy nên không vào được với vai học viên. Muốn tự luyện, hãy tạo một lớp tự học ở trang Lớp học.",
};

export async function joinClassAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const typed = readField(formData, "code");
  const code = normalizeJoinCode(typed);
  const values = { code: typed };
  // The message for a malformed code matches an unknown code so nothing is revealed.
  if (!isJoinCode(code)) {
    return { error: JOIN_MESSAGES.invalid_code, values };
  }
  const account = await getCurrentAccount();
  // A guest first sees which class the code opens, then signs up or in and comes back to join.
  if (!account) {
    redirect(`/join-class?code=${encodeURIComponent(code)}`);
  }
  let classId: string | null;
  try {
    const result = await joinClass(account.id, code);
    if (result.status !== "joined" && result.status !== "already_member") {
      return { error: JOIN_MESSAGES[result.status], values };
    }
    classId = result.class_id;
  } catch {
    return { error: "Chưa vào được lớp. Bạn thử lại nhé.", values };
  }
  redirect(classId ? `/classes/${classId}` : "/classes");
}

export async function createClassAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const account = await requireTeacherAction();
  if (!account) {
    return { error: ERROR_MESSAGES.not_found };
  }
  let classId: string;
  try {
    const settings = classSettingsSchema.parse({
      name: readField(formData, "name"),
      capacity: readField(formData, "capacity"),
      meetingUrl: readField(formData, "meetingUrl"),
      languageTag: readField(formData, "languageTag"),
      passScore: readField(formData, "passScore") || "70",
    });
    classId = await createClass(account.id, settings, readField(formData, "selfStudy") === "on");
  } catch (error) {
    return { error: describeError(error), values: typedValues(formData, CLASS_FIELDS) };
  }
  redirect(`/teach/classes/${classId}`);
}

export async function updateClassAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const account = await requireTeacherAction();
  if (!account) {
    return { error: ERROR_MESSAGES.not_found };
  }
  try {
    const settings = classSettingsSchema.parse({
      name: readField(formData, "name"),
      capacity: readField(formData, "capacity"),
      meetingUrl: readField(formData, "meetingUrl"),
      languageTag: readField(formData, "languageTag"),
      passScore: readField(formData, "passScore"),
    });
    await updateClassSettings(account.id, readField(formData, "classId"), {
      ...settings,
      active: readField(formData, "active") === "on",
      revision: z.coerce.number().int().nonnegative().parse(readField(formData, "revision")),
    });
  } catch (error) {
    return { error: describeError(error), values: typedValues(formData, CLASS_FIELDS) };
  }
  refresh();
  return { notice: "Đã lưu cài đặt lớp." };
}

export async function joinCodeAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const account = await requireTeacherAction();
  if (!account) {
    return { error: ERROR_MESSAGES.not_found };
  }
  const classId = readField(formData, "classId");
  const operation = readField(formData, "operation");
  try {
    if (operation === "rotate") {
      await rotateJoinCode(account.id, classId);
    } else {
      await setJoinEnabled(account.id, classId, operation === "enable");
    }
  } catch (error) {
    return { error: describeError(error) };
  }
  refresh();
  return {
    notice:
      operation === "rotate"
        ? "Đã đổi mã lớp. Mã cũ không dùng được nữa."
        : "Đã cập nhật trạng thái nhận học viên.",
  };
}

// From the editor: put the lesson's newest published version into one class in a single step.
const REMOVE_MESSAGES = {
  removed: "Đã gỡ bài khỏi lớp. Học viên không còn thấy bài này.",
  not_in_class: "Bài này không còn trong lớp.",
  has_assignments:
    "Lớp đã có bài tập giao từ bài này nên không gỡ được. Muốn học viên tạm không thấy bài, đặt giờ mở bài vào tương lai ở trang Giao bài.",
} as const;

export async function removeClassLessonAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const account = await requireTeacherAction();
  if (!account) {
    return { error: ERROR_MESSAGES.not_found };
  }
  let status: keyof typeof REMOVE_MESSAGES;
  try {
    status = await removeClassLesson(
      account.id,
      readField(formData, "classId"),
      readField(formData, "lessonId"),
    );
  } catch (error) {
    return { error: describeError(error) };
  }
  if (status === "has_assignments") {
    return { error: REMOVE_MESSAGES[status] };
  }
  refresh();
  return { notice: REMOVE_MESSAGES[status] };
}

const ARCHIVE_MESSAGES = {
  archived: "Đã lưu trữ bài. Bài nằm ở mục Bài đã lưu trữ cuối trang và không tính vào hạn mức.",
  restored: "Đã đưa bài trở lại danh sách.",
  in_class: "Bài đang dùng trong một lớp đang hoạt động. Gỡ bài khỏi lớp trước rồi mới lưu trữ.",
  quota_exceeded: "Đã đạt hạn mức bài học. Lưu trữ bớt bài khác trước khi đưa bài này trở lại.",
} as const;

export async function archiveLessonAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const account = await requireTeacherAction();
  if (!account) {
    return { error: ERROR_MESSAGES.not_found };
  }
  let status: keyof typeof ARCHIVE_MESSAGES;
  try {
    status = await setLessonArchived(
      account.id,
      readField(formData, "lessonId"),
      readField(formData, "operation") !== "restore",
    );
  } catch (error) {
    return { error: describeError(error) };
  }
  if (status === "in_class" || status === "quota_exceeded") {
    return { error: ARCHIVE_MESSAGES[status] };
  }
  // An archived public lesson leaves the public catalog and the teacher page that points to it.
  revalidatePath("/lessons");
  revalidatePath("/for-teachers");
  refresh();
  return { notice: ARCHIVE_MESSAGES[status] };
}

export async function pinLatestVersionAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const account = await requireTeacherAction();
  if (!account) {
    return { error: ERROR_MESSAGES.not_found };
  }
  let result;
  try {
    result = await pinLatestVersion(
      account.id,
      readField(formData, "classId"),
      readField(formData, "lessonId"),
    );
  } catch (error) {
    return { error: describeError(error) };
  }
  refresh();
  return {
    notice: result.wasInClass
      ? "đã cập nhật lên bản mới nhất."
      : "đã đưa bài vào lớp, học viên mở được ngay.",
  };
}

const INVALID_SCHEDULE = "Lịch học chưa hợp lệ. Kiểm tra thứ, giờ bắt đầu và thời lượng từng buổi.";

// The form sends its slot rows as JSON; the server parses them again before saving.
export async function classScheduleAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const account = await requireTeacherAction();
  if (!account) {
    return { error: ERROR_MESSAGES.not_found };
  }
  let slots: unknown;
  try {
    slots = JSON.parse(readField(formData, "slots") || "[]");
  } catch {
    return { error: INVALID_SCHEDULE };
  }
  const parsed = classScheduleSchema.safeParse({ slots, note: readField(formData, "note") });
  if (!parsed.success) {
    return { error: INVALID_SCHEDULE };
  }
  try {
    await saveClassSchedule(account.id, readField(formData, "classId"), parsed.data);
  } catch (error) {
    return { error: describeError(error) };
  }
  refresh();
  return { notice: "Đã lưu lịch học." };
}

export async function removeStudentAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const account = await requireTeacherAction();
  if (!account) {
    return { error: ERROR_MESSAGES.not_found };
  }
  try {
    await removeClassMember(
      account.id,
      readField(formData, "classId"),
      readField(formData, "studentId"),
    );
  } catch (error) {
    return { error: describeError(error) };
  }
  refresh();
  return { notice: "Đã xóa học viên khỏi lớp." };
}

export async function leaveClassAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const account = await getCurrentAccount();
  if (!account) {
    redirect(signInPath("/classes"));
  }
  try {
    await leaveClass(account.id, readField(formData, "classId"));
  } catch (error) {
    if (
      error instanceof ServiceError &&
      (error.code === "not_member" || error.code === "not_found")
    ) {
      return { error: "Bạn không còn trong lớp này." };
    }
    return { error: "Chưa rời lớp được. Bạn thử lại nhé." };
  }
  redirect("/classes");
}

const dailySizeSchema = z
  .string()
  .transform((value) => (value ? Number(value) : null))
  .pipe(
    z.union([z.null(), z.number().int().min(MIN_DAILY_PRACTICE_SIZE).max(MAX_DAILY_PRACTICE_SIZE)]),
  );

// Empty is the proportional rule (null in the database), as the form's first option.
const dailyListeningSchema = z
  .string()
  .transform((value) => (value ? Number(value) : null))
  .pipe(z.union([z.null(), z.number().int().min(0).max(10)]));

const dailyLessonSchema = z
  .string()
  .max(100)
  .transform((value) => value || null);

const dailyFormatSchema = z.enum(DAILY_FORMATS);

const TODAY_ERRORS = {
  disabled: "Chọn số câu và bấm Lưu trước khi giao bài hôm nay.",
  no_lesson: "Lớp chưa có bài học nào đang mở. Thêm bài vào lớp trước.",
  no_questions: "Các bài đang mở của lớp chưa có câu luyện tự chấm.",
} as const;

export async function dailyPracticeAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const account = await requireTeacherAction();
  if (!account) {
    return { error: ERROR_MESSAGES.not_found };
  }
  const classId = readField(formData, "classId");
  if (readField(formData, "operation") === "today") {
    try {
      // The choices on screen are saved first, so today's set uses the source just picked
      // instead of the one saved earlier. "Tắt" is never saved from this button.
      const size = dailySizeSchema.parse(readField(formData, "size"));
      if (size) {
        const lessonId = dailyLessonSchema.parse(readField(formData, "lessonId"));
        const listeningCount = dailyListeningSchema.parse(readField(formData, "listeningCount"));
        const format = dailyFormatSchema.parse(readField(formData, "format"));
        await setDailyPractice(account.id, classId, size, lessonId, listeningCount, format);
      }
      const outcome = await createTodayPractice(account.id, classId, new Date());
      if (outcome.status !== "created" && outcome.status !== "exists") {
        return { error: TODAY_ERRORS[outcome.status] };
      }
      refresh();
      return {
        notice:
          outcome.status === "created"
            ? `Đã giao bài luyện hôm nay (${outcome.questionCount} câu). Học viên thấy ngay trong lớp.`
            : `Hôm nay lớp đã có bài luyện (${outcome.questionCount} câu).`,
      };
    } catch (error) {
      return { error: describeError(error) };
    }
  }
  let size: number | null;
  try {
    size = dailySizeSchema.parse(readField(formData, "size"));
    const lessonId = dailyLessonSchema.parse(readField(formData, "lessonId"));
    const listeningCount = dailyListeningSchema.parse(readField(formData, "listeningCount"));
    const format = dailyFormatSchema.parse(readField(formData, "format"));
    await setDailyPractice(account.id, classId, size, lessonId, listeningCount, format);
  } catch (error) {
    return { error: describeError(error) };
  }
  refresh();
  return {
    notice: size
      ? `Đã bật: mỗi sáng 6:00 Reng tự giao ${size} câu luyện tập.`
      : "Đã tắt bài luyện hằng ngày. Bài đã giao vẫn giữ nguyên.",
  };
}

const classLessonSchema = z.object({
  classId: z.uuid(),
  lessonId: z.string().min(1).max(100),
  versionId: z.uuid(),
  orderNo: z.coerce.number().int().min(1).max(500),
  availableAt: z.iso.datetime({ offset: true }),
});

export async function setClassLessonAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const account = await requireTeacherAction();
  if (!account) {
    return { error: ERROR_MESSAGES.not_found };
  }
  try {
    await setClassLesson(
      account.id,
      classLessonSchema.parse({
        classId: readField(formData, "classId"),
        lessonId: readField(formData, "lessonId"),
        versionId: readField(formData, "versionId"),
        orderNo: readField(formData, "orderNo"),
        availableAt: readField(formData, "availableAt"),
      }),
    );
  } catch (error) {
    return { error: describeError(error) };
  }
  refresh();
  return { notice: "Đã cập nhật nội dung lớp." };
}

const starterCourseSchema = z.object({
  classId: z.uuid(),
  courseId: z.string().min(1).max(40),
  startsAt: z.iso.datetime({ offset: true }),
  spacingDays: z.coerce.number().pipe(z.union([z.literal(0), z.literal(1), z.literal(7)])),
});

export async function addStarterCourseAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const account = await requireTeacherAction();
  if (!account) {
    return { error: ERROR_MESSAGES.not_found };
  }
  let result;
  try {
    const input = starterCourseSchema.parse({
      classId: readField(formData, "classId"),
      courseId: readField(formData, "courseId"),
      startsAt: readField(formData, "startsAt"),
      spacingDays: readField(formData, "spacingDays"),
    });
    result = await addStarterCourseToClass(account.id, input.classId, input.courseId, input);
  } catch (error) {
    return { error: describeError(error) };
  }
  refresh();
  const parts = [
    result.added.length
      ? `Đã thêm ${result.added.length} bài vào lớp; học viên thấy mỗi bài từ giờ mở của bài đó.`
      : "Không có bài mới nào cần thêm.",
  ];
  if (result.alreadyInClass) {
    parts.push(`${result.alreadyInClass} bài đã có trong lớp nên giữ nguyên.`);
  }
  if (result.editedDrafts.length) {
    parts.push(
      `Chưa thêm ${result.editedDrafts.join(", ")}: bạn đang sửa bản nháp, hãy xuất bản trong trình soạn rồi bấm lại.`,
    );
  }
  if (result.notPublishable.length) {
    parts.push(
      `Chưa xuất bản được ${result.notPublishable.join(", ")}: mở bài trong trình soạn để xem lỗi.`,
    );
  }
  const notice = parts.join(" ");
  return result.added.length || !(result.editedDrafts.length || result.notPublishable.length)
    ? { notice }
    : { error: notice };
}

export async function publishAssignmentAction(input: PublishAssignmentInput): Promise<ActionState> {
  const account = await requireTeacherAction();
  if (!account) {
    return { error: ERROR_MESSAGES.not_found };
  }
  let assignmentId: string;
  try {
    assignmentId = await publishAssignment(account.id, input);
  } catch (error) {
    return { error: describeError(error) };
  }
  // Back on the class page the new assignment is named and its list is in view.
  redirect(`/teach/classes/${input.classId}?assigned=${assignmentId}#assignments-title`);
}

const JLPT_EXAM_FIELDS = [
  "lessonId",
  "level",
  "title",
  "dueAt",
  "timeLimitMinutes",
  "feedbackPolicy",
] as const;

const JLPT_EXAM_ERRORS: Record<string, string> = {
  not_japanese: "Thi thử JLPT chỉ dành cho lớp tiếng Nhật.",
  // The exam form calls the deadline "Mở đến", not "Hạn nộp".
  due_in_past: "Thời điểm Mở đến phải ở sau thời điểm hiện tại.",
  no_exam_questions:
    "Bài nguồn chưa có câu nào xếp được vào phần thi JLPT (cần nhãn như 文字・語彙, 文法, 読解 hoặc câu nghe). Chọn ngân hàng ôn N5/N4.",
  invalid_input: "Kiểm tra lại cấp, thời gian làm bài (5–240 phút) và cách công bố điểm.",
  official_level: "Đề trọn bộ chỉ giao đúng cấp của đề. Chọn lại cấp N5 hoặc N4 cho khớp với đề.",
  // The exam's questions are no longer all in the version the class uses: the bank was updated
  // between loading the page and publishing.
  invalid_items:
    "Câu của đề không còn khớp với bài nguồn của lớp (bài vừa được cập nhật). Tải lại trang rồi giao đề lại.",
  // Production before migration 20261109032029: the function does not exist yet.
  database_error:
    "Chưa tạo được đề thi thử. Thử lại sau ít phút; nếu vẫn lỗi, báo quản trị viên Reng.",
};

export async function publishJlptExamAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const values = typedValues(formData, JLPT_EXAM_FIELDS);
  const account = await requireTeacherAction();
  if (!account) {
    return { error: ERROR_MESSAGES.not_found, values };
  }
  const classId = readField(formData, "classId");
  const parsed = publishJlptExamSchema.safeParse({
    classId,
    lessonId: values.lessonId,
    level: values.level,
    title: values.title,
    dueAt: values.dueAt,
    timeLimitMinutes: Number(values.timeLimitMinutes),
    feedbackPolicy: values.feedbackPolicy,
  });
  if (!parsed.success) {
    return {
      error: values.dueAt
        ? JLPT_EXAM_ERRORS.invalid_input
        : "Chọn thời điểm Mở đến (giờ Việt Nam) cho đề thi thử.",
      values,
    };
  }
  let assignmentId: string;
  try {
    ({ assignmentId } = await publishJlptExam(account.id, parsed.data));
  } catch (error) {
    const code = error instanceof ServiceError ? error.code : "";
    return { error: JLPT_EXAM_ERRORS[code] ?? describeError(error), values };
  }
  redirect(`/teach/classes/${classId}?assigned=${assignmentId}#assignments-title`);
}

export async function acceptAnswerAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const account = await requireTeacherAction();
  if (!account) {
    return { error: ERROR_MESSAGES.not_found };
  }
  let result;
  try {
    result = await acceptAnswerVariant(account.id, {
      classId: readField(formData, "classId"),
      studentId: readField(formData, "studentId"),
      assignmentId: readField(formData, "assignmentId"),
      questionId: readField(formData, "questionId"),
    });
  } catch (error) {
    return { error: describeError(error) };
  }
  refresh();
  const later = result.isPractice
    ? " Các bài luyện sau từ cùng bài học cũng chấp nhận câu trả lời này."
    : "";
  return {
    notice: `Đã chấp nhận “${result.variant}”: ${result.regraded} bài làm được cộng điểm.${later}`,
  };
}

export async function closeAssignmentAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const account = await requireTeacherAction();
  if (!account) {
    return { error: ERROR_MESSAGES.not_found };
  }
  try {
    await closeAssignment(account.id, readField(formData, "assignmentId"));
  } catch (error) {
    return { error: describeError(error) };
  }
  refresh();
  return { notice: "Đã đóng bài. Học viên không bắt đầu hoặc nộp thêm được." };
}

export async function classSessionAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const account = await requireTeacherAction();
  if (!account) {
    return { error: ERROR_MESSAGES.not_found };
  }
  if (readField(formData, "operation") === "delete") {
    try {
      await deleteClassSession(
        account.id,
        readField(formData, "classId"),
        readField(formData, "sessionId"),
      );
    } catch (error) {
      return { error: describeError(error) };
    }
    refresh();
    return { notice: "Đã xóa buổi dạy khỏi nhật ký." };
  }
  try {
    const input = classSessionInputSchema.parse({
      classId: readField(formData, "classId"),
      taughtOn: readField(formData, "taughtOn"),
      lessonId: readField(formData, "lessonId"),
      slideReached: readField(formData, "slideReached"),
      notes: readField(formData, "notes"),
    });
    if (isFutureSession(input.taughtOn, toVietnamDate(new Date()))) {
      return {
        error: "Ngày dạy không được ở sau hôm nay.",
        values: typedValues(formData, SESSION_FIELDS),
      };
    }
    await recordClassSession(account.id, input);
  } catch (error) {
    return { error: describeError(error), values: typedValues(formData, SESSION_FIELDS) };
  }
  refresh();
  return { notice: "Đã ghi buổi dạy vào nhật ký." };
}

// The teacher marks who took part in a recorded session; a learner left unticked is absent.
export async function sessionAttendanceAction(
  _state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const account = await requireTeacherAction();
  if (!account) {
    return { error: ERROR_MESSAGES.not_found };
  }
  const parsed = sessionAttendanceInputSchema.safeParse({
    classId: readField(formData, "classId"),
    sessionId: readField(formData, "sessionId"),
    memberIds: formData.getAll("memberId").map(String),
    presentIds: formData.getAll("presentId").map(String),
  });
  if (!parsed.success) {
    return { error: GENERIC_ERROR };
  }
  try {
    await saveSessionAttendance(account.id, parsed.data);
  } catch (error) {
    return { error: describeError(error) };
  }
  refresh();
  const present = parsed.data.presentIds.length;
  const marked = present + parsed.data.absentIds.length;
  return { notice: `Đã lưu điểm danh: có mặt ${present}/${marked}.` };
}
