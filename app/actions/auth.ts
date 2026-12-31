"use server";

import { isAuthRetryableFetchError } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { ACCOUNT_DELETION_WORD, isAccountDeletionWord } from "@/lib/account-deletion";
import {
  defaultHomePath,
  googleCallbackPath,
  safeNextPath,
  signInErrorPath,
} from "@/lib/auth-paths";
import { getCurrentAccount } from "@/lib/server/account";
import { deleteLearnerAccount } from "@/lib/server/account-deletion";
import { hasPasswordSignIn, isCurrentPassword } from "@/lib/server/password-check";
import { canSetNewPassword } from "@/lib/server/password-reset";
import { getRequestOrigin } from "@/lib/server/request-origin";
import {
  createServiceClient,
  isGoogleAuthEnabled,
  selectOptional,
  ServiceError,
} from "@/lib/server/supabase";
import { createSessionClient } from "@/lib/supabase-session";

export interface AuthFormState {
  error?: string;
  notice?: string;
  sentTo?: string;
  unconfirmedEmail?: string;
  /** What was typed, so the form shows it again after React clears it (passwords never). */
  values?: { email?: string; fullName?: string };
}

const UNAVAILABLE = "Tài khoản chưa được kích hoạt trên hệ thống này.";
const SESSION_EXPIRED = "Phiên đăng nhập đã hết. Đăng nhập lại rồi thử lại nhé.";
const UNREACHABLE = "Chưa kết nối được để đăng nhập. Kiểm tra mạng rồi thử lại sau ít phút nhé.";
const RATE_LIMITED = "Bạn thao tác hơi nhanh. Đợi vài phút rồi thử lại nhé.";

const email = z.email("Email chưa đúng định dạng.").max(254);
const password = z
  .string()
  .min(8, "Mật khẩu cần ít nhất 8 ký tự.")
  .max(72, "Mật khẩu tối đa 72 ký tự.");

function readField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function firstIssue(error: z.ZodError) {
  return error.issues[0]?.message ?? "Thông tin chưa hợp lệ.";
}

// Email links come back to this deployment; Supabase also checks them against its allowlist.
async function getSiteOrigin() {
  if (process.env.SITE_URL) {
    return process.env.SITE_URL.replace(/\/$/, "");
  }
  return getRequestOrigin(await headers());
}

async function confirmationLink(nextPath: string) {
  return `${await getSiteOrigin()}/auth/confirm?next=${encodeURIComponent(nextPath)}`;
}

function isRateLimited(error: { status?: number; code?: string }) {
  return error.status === 429 || error.code === "over_email_send_rate_limit";
}

const signUpSchema = z.object({
  fullName: z.string().trim().min(1, "Nhập họ tên của bạn.").max(80, "Họ tên tối đa 80 ký tự."),
  email,
  password,
});

export async function signUp(state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const result = await createAccount(state, formData);
  return {
    ...result,
    values: { fullName: readField(formData, "fullName"), email: readField(formData, "email") },
  };
}

async function createAccount(_state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const client = await createSessionClient();
  if (!client) {
    return { error: UNAVAILABLE };
  }
  const parsed = signUpSchema.safeParse({
    fullName: readField(formData, "fullName"),
    email: readField(formData, "email").trim(),
    password: readField(formData, "password"),
  });
  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }
  const nextPath = safeNextPath(readField(formData, "next"), "/classes");
  const { data, error } = await client.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.fullName },
      emailRedirectTo: await confirmationLink(nextPath),
    },
  });
  if (error && isRateLimited(error)) {
    return { error: RATE_LIMITED };
  }
  if (error && error.code === "weak_password") {
    return { error: "Mật khẩu quá dễ đoán. Chọn mật khẩu dài hơn hoặc khó đoán hơn." };
  }
  // Without email confirmation (production) Supabase says when the email is taken; with it, the
  // answer looks like a new sign-up so nothing is revealed.
  if (error && (error.code === "user_already_exists" || error.code === "email_exists")) {
    return {
      error:
        "Email này đã có tài khoản. Bấm Đăng nhập bên dưới; nếu quên mật khẩu, dùng Quên mật khẩu? ở trang Đăng nhập.",
    };
  }
  if (error) {
    return { error: "Chưa tạo được tài khoản. Bạn thử lại sau ít phút nhé." };
  }
  // A project without email confirmation signs the new account in right away.
  if (data.session) {
    redirect(nextPath);
  }
  // Same response whether or not the address already has an account.
  return { sentTo: parsed.data.email };
}

const signInSchema = z.object({ email, password: z.string().min(1, "Nhập mật khẩu.").max(72) });

export async function signIn(state: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const result = await signInWithPassword(state, formData);
  // A wrong password should be the only thing to type again.
  return { ...result, values: { email: readField(formData, "email") } };
}

async function signInWithPassword(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const client = await createSessionClient();
  if (!client) {
    return { error: UNAVAILABLE };
  }
  const parsed = signInSchema.safeParse({
    email: readField(formData, "email").trim(),
    password: readField(formData, "password"),
  });
  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }
  const { data, error } = await client.auth.signInWithPassword(parsed.data);
  if (error?.code === "email_not_confirmed") {
    return {
      error: "Email này chưa được xác nhận. Mở thư xác nhận hoặc gửi lại thư mới.",
      unconfirmedEmail: parsed.data.email,
    };
  }
  if (error && isRateLimited(error)) {
    return { error: RATE_LIMITED };
  }
  if (error && isAuthRetryableFetchError(error)) {
    return { error: UNREACHABLE };
  }
  if (error || !data.user) {
    return { error: "Email hoặc mật khẩu chưa đúng." };
  }
  const profile = await selectOptional(
    createServiceClient().from("profiles").select("role").eq("id", data.user.id).maybeSingle(),
    z.object({ role: z.enum(["student", "teacher"]) }),
  );
  redirect(safeNextPath(readField(formData, "next"), defaultHomePath(profile?.role ?? "student")));
}

// Google returns to the origin that started sign-in, because the PKCE verifier cookie is set on
// it; Supabase still checks the callback URL against its redirect allowlist.
export async function signInWithGoogle(formData: FormData) {
  const nextPath = safeNextPath(readField(formData, "next"), "");
  const client = isGoogleAuthEnabled() ? await createSessionClient() : null;
  if (!client) {
    redirect(signInErrorPath("google", nextPath));
  }
  const origin = getRequestOrigin(await headers());
  const { data, error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${origin}${googleCallbackPath(nextPath)}`,
      // Shared family phones and laptops often hold several Google accounts.
      queryParams: { prompt: "select_account" },
    },
  });
  if (error || !data.url) {
    redirect(signInErrorPath("google", nextPath));
  }
  redirect(data.url);
}

export async function resendConfirmation(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const client = await createSessionClient();
  if (!client) {
    return { error: UNAVAILABLE };
  }
  const parsed = email.safeParse(readField(formData, "email").trim());
  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }
  const { error } = await client.auth.resend({
    type: "signup",
    email: parsed.data,
    options: {
      emailRedirectTo: await confirmationLink(
        safeNextPath(readField(formData, "next"), "/classes"),
      ),
    },
  });
  if (error && isRateLimited(error)) {
    return { error: RATE_LIMITED };
  }
  return { notice: "Nếu email này đang chờ xác nhận, thư mới sẽ đến trong vài phút." };
}

export async function requestPasswordReset(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const client = await createSessionClient();
  if (!client) {
    return { error: UNAVAILABLE };
  }
  const parsed = email.safeParse(readField(formData, "email").trim());
  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }
  const { error } = await client.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: await confirmationLink("/reset-password"),
  });
  if (error && isRateLimited(error)) {
    return { error: RATE_LIMITED };
  }
  return {
    notice:
      "Nếu email này có tài khoản, thư đặt lại mật khẩu sẽ đến trong vài phút. Không thấy thư (kể cả mục Spam) thì nhắn giáo viên để nhờ quản trị viên Reng cấp mật khẩu tạm.",
  };
}

const resetSchema = z
  .object({ password, confirmPassword: z.string() })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Hai lần nhập mật khẩu chưa khớp.",
  });

export async function resetPassword(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const client = await createSessionClient();
  if (!client) {
    return { error: UNAVAILABLE };
  }
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user || !(await canSetNewPassword(client))) {
    return { error: "Link đặt lại đã hết hạn. Hãy gửi yêu cầu mới." };
  }
  const parsed = resetSchema.safeParse({
    password: readField(formData, "password"),
    confirmPassword: readField(formData, "confirmPassword"),
  });
  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }
  const { error } = await client.auth.updateUser({ password: parsed.data.password });
  if (error?.code === "same_password") {
    return { error: "Mật khẩu mới cần khác mật khẩu cũ." };
  }
  if (error) {
    return { error: "Chưa đổi được mật khẩu. Bạn thử lại nhé." };
  }
  await client.auth.signOut({ scope: "others" });
  const profile = await selectOptional(
    createServiceClient().from("profiles").select("role").eq("id", user.id).maybeSingle(),
    z.object({ role: z.enum(["student", "teacher"]) }),
  );
  redirect(defaultHomePath(profile?.role ?? "student"));
}

export async function signOut() {
  const client = await createSessionClient();
  await client?.auth.signOut({ scope: "local" });
  redirect("/");
}

// The account page: profiles RLS lets a person change only their own full_name.
export async function updateAccountName(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const client = await createSessionClient();
  if (!client) {
    return { error: UNAVAILABLE };
  }
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) {
    return { error: SESSION_EXPIRED };
  }
  const parsed = signUpSchema.shape.fullName.safeParse(readField(formData, "fullName"));
  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }
  const { error } = await client
    .from("profiles")
    .update({ full_name: parsed.data })
    .eq("id", user.id);
  if (error) {
    return { error: "Chưa lưu được họ tên. Bạn thử lại nhé." };
  }
  revalidatePath("/settings/account");
  return { notice: "Đã lưu họ tên." };
}

// A signed-in person sets a new password without the reset email; other devices sign out, as
// after a reset. An account that already has a password confirms it first, so someone at a device
// left signed in cannot lock the owner out.
export async function changePassword(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const client = await createSessionClient();
  if (!client) {
    return { error: UNAVAILABLE };
  }
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) {
    return { error: SESSION_EXPIRED };
  }
  const parsed = resetSchema.safeParse({
    password: readField(formData, "password"),
    confirmPassword: readField(formData, "confirmPassword"),
  });
  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }
  if (hasPasswordSignIn(user.app_metadata)) {
    const current = readField(formData, "currentPassword");
    if (!current) {
      return { error: "Nhập mật khẩu đang dùng." };
    }
    const isCurrent = await isCurrentPassword(user.email ?? "", current);
    if (isCurrent === false) {
      return { error: "Mật khẩu đang dùng chưa đúng." };
    }
    if (isCurrent === null) {
      return { error: "Chưa kiểm tra được mật khẩu đang dùng. Bạn thử lại sau ít phút." };
    }
  }
  const { error } = await client.auth.updateUser({ password: parsed.data.password });
  if (error?.code === "same_password") {
    return { error: "Mật khẩu mới cần khác mật khẩu đang dùng." };
  }
  if (error?.code === "weak_password") {
    return { error: "Mật khẩu quá dễ đoán. Chọn mật khẩu dài hơn hoặc khó đoán hơn." };
  }
  if (error?.code === "reauthentication_needed") {
    return { error: "Vì an toàn, hãy đăng xuất, đăng nhập lại rồi đổi mật khẩu." };
  }
  if (error && isRateLimited(error)) {
    return { error: RATE_LIMITED };
  }
  if (error) {
    return { error: "Chưa đổi được mật khẩu. Bạn thử lại nhé." };
  }
  await client.auth.signOut({ scope: "others" });
  return { notice: "Đã lưu mật khẩu mới. Các thiết bị khác cần đăng nhập lại." };
}

const TEACHING_ACCOUNT =
  "Tài khoản dạy học hoặc quản trị không tự xóa được, vì lớp, bài học và kết quả của học viên có thể phụ thuộc vào nó. Hãy gửi yêu cầu cho quản trị viên Reng (email ở trang Quyền riêng tư).";

// A learner deletes their own account (lib/server/account-deletion.ts); a teaching or admin
// account needs an operator because classes and lessons depend on it.
export async function deleteOwnAccount(
  _state: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const account = await getCurrentAccount();
  if (!account) {
    return { error: SESSION_EXPIRED };
  }
  if (account.role === "teacher") {
    return { error: TEACHING_ACCOUNT };
  }
  if (!isAccountDeletionWord(readField(formData, "confirm"))) {
    return { error: `Gõ ${ACCOUNT_DELETION_WORD} vào ô xác nhận để xóa tài khoản.` };
  }
  try {
    await deleteLearnerAccount(account.id);
  } catch (error) {
    if (error instanceof ServiceError && error.code === "teaching_account") {
      return { error: TEACHING_ACCOUNT };
    }
    console.error("Account deletion failed", account.id, error);
    return { error: "Chưa xóa được tài khoản. Bạn thử lại sau ít phút nhé." };
  }
  const client = await createSessionClient();
  await client?.auth.signOut({ scope: "local" }).catch(() => undefined);
  redirect("/account-deleted");
}
