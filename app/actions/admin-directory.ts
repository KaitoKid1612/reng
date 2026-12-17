"use server";

import { refresh } from "next/cache";
import { z } from "zod";

import { getCurrentAccount } from "@/lib/server/account";
import {
  removeStudentAsAdmin,
  renameAccount,
  setAccountLock,
  updateAdminClass,
} from "@/lib/server/admin-directory";
import { ServiceError } from "@/lib/server/supabase";

import type { AdminActionState } from "@/app/actions/admin";

const DENIED = "Bạn không có quyền quản trị cho thao tác này.";
const FAILURE = "Chưa lưu được thay đổi. Thử lại sau nhé.";

const ERROR_MESSAGES: Record<string, string> = {
  not_found: DENIED,
  class_not_found: "Không tìm thấy lớp này. Tải lại trang để xem danh sách mới.",
  invalid_input: "Tên không được để trống hoặc quá dài.",
  not_member: "Học viên này không còn trong lớp.",
  admin_account: "Tài khoản quản trị không khóa được.",
};

// The database checks that the caller is an admin before it changes anything, and writes the
// change to the activity log.
async function runAsAdmin(
  change: (adminId: string) => Promise<void>,
  notice: string,
): Promise<AdminActionState> {
  const account = await getCurrentAccount();
  if (!account) {
    return { error: DENIED };
  }
  try {
    await change(account.id);
  } catch (error) {
    return {
      error: error instanceof ServiceError ? (ERROR_MESSAGES[error.code] ?? FAILURE) : FAILURE,
    };
  }
  refresh();
  return { notice };
}

const id = z.uuid();

export async function renameClassAction(
  _state: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = z
    .object({ classId: id, name: z.string().trim().min(1).max(120), active: z.enum(["0", "1"]) })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Tên lớp cần có từ 1 đến 120 ký tự." };
  }
  const { classId, name, active } = parsed.data;
  return runAsAdmin(
    (adminId) => updateAdminClass(adminId, classId, { name, active: active === "1" }),
    "Đã lưu tên lớp.",
  );
}

export async function setClassActiveAction(classId: string, name: string, isActive: boolean) {
  if (!id.safeParse(classId).success) {
    return { error: FAILURE };
  }
  return runAsAdmin(
    (adminId) => updateAdminClass(adminId, classId, { name, active: isActive }),
    isActive ? `Đã mở lại lớp “${name}”.` : `Đã lưu trữ lớp “${name}”.`,
  );
}

export async function removeStudentAsAdminAction(classId: string, userId: string, name: string) {
  if (!id.safeParse(classId).success || !id.safeParse(userId).success) {
    return { error: FAILURE };
  }
  return runAsAdmin(
    (adminId) => removeStudentAsAdmin(adminId, classId, userId),
    `Đã đưa ${name} ra khỏi lớp. Điểm vẫn được giữ.`,
  );
}

export async function renameAccountAction(
  _state: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const parsed = z
    .object({ userId: id, name: z.string().trim().min(1).max(80) })
    .safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { error: "Họ tên cần có từ 1 đến 80 ký tự." };
  }
  return runAsAdmin(
    (adminId) => renameAccount(adminId, parsed.data.userId, parsed.data.name),
    "Đã lưu họ tên.",
  );
}

export async function setAccountLockAction(userId: string, name: string, isLocked: boolean) {
  if (!id.safeParse(userId).success) {
    return { error: FAILURE };
  }
  return runAsAdmin(
    (adminId) => setAccountLock(adminId, userId, isLocked),
    isLocked ? `Đã khóa tài khoản ${name}.` : `Đã mở khóa tài khoản ${name}.`,
  );
}
