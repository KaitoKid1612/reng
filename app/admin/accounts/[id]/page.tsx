import Link from "next/link";

import {
  removeStudentAsAdminAction,
  renameAccountAction,
  setAccountLockAction,
} from "@/app/actions/admin-directory";
import { ConfirmActionButton } from "@/components/admin/confirm-action-button";
import { RenameForm } from "@/components/admin/rename-form";
import { requireAdmin } from "@/lib/server/admin";
import { getAdminAccount } from "@/lib/server/admin-directory";
import { loadOrNotFound } from "@/lib/server/pages";
import { formatStudyDateTime, formatStudyDay, toStudyDay } from "@/lib/study-days";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Chi tiết tài khoản" };

interface AdminAccountPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminAccountPage({ params }: AdminAccountPageProps) {
  const { id } = await params;
  await requireAdmin(`/admin/accounts/${id}`);
  const account = await loadOrNotFound(getAdminAccount(id));
  const name = account.fullName || account.email || "Chưa đặt tên";
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>
            {name}{" "}
            {account.lockedAt && <span className="status-badge status-wrong">Đang khóa</span>}
          </h1>
          <p>
            {account.email}. {account.role === "teacher" ? "Giáo viên" : "Học viên"}, tạo ngày{" "}
            {formatStudyDay(toStudyDay(account.createdAt))}
            {account.lastSignInAt
              ? `, đăng nhập gần nhất ${formatStudyDateTime(account.lastSignInAt)}`
              : ""}
            .
          </p>
        </div>
      </div>
      <div className="admin-account">
        <div>
          <section className="section-block" aria-labelledby="joined-title">
            <h2 id="joined-title">Lớp đang học</h2>
            {account.joined.length ? (
              <ul className="item-list directory-list">
                {account.joined.map((item) => (
                  <li key={item.id}>
                    <div>
                      <h3>
                        <Link href={`/admin/classes/${item.id}`}>{item.name}</Link>
                      </h3>
                      <p className="item-meta">
                        {item.self_study
                          ? "Lớp tự học"
                          : `Vào lớp ${formatStudyDay(toStudyDay(item.joinedAt))}`}
                        {item.active ? "" : ", lớp đã lưu trữ"}
                      </p>
                    </div>
                    {!item.self_study && (
                      <ConfirmActionButton
                        label="Đưa ra khỏi lớp"
                        subject={item.name}
                        title={`Đưa ${name} ra khỏi lớp?`}
                        description="Bài nộp và điểm vẫn được giữ, và nhập lại mã lớp thì vào lại được."
                        confirmLabel="Đưa ra khỏi lớp"
                        isDanger
                        action={removeStudentAsAdminAction.bind(null, item.id, id, name)}
                      />
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">Chưa vào lớp nào.</p>
            )}
          </section>
          {account.taught.length > 0 && (
            <section className="section-block" aria-labelledby="taught-title">
              <h2 id="taught-title">Lớp đang dạy</h2>
              <ul className="item-list directory-list">
                {account.taught.map((item) => (
                  <li key={item.id}>
                    <h3>
                      <Link href={`/admin/classes/${item.id}`}>{item.name}</Link>
                    </h3>
                    {!item.active && (
                      <span className="status-badge status-neutral">Đã lưu trữ</span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        <div>
          <section className="form-card" aria-labelledby="name-title">
            <h2 id="name-title">Họ tên</h2>
            <RenameForm
              label="Tên hiện trong lớp và bảng điểm"
              name={account.fullName}
              maxLength={80}
              fields={{ userId: id }}
              action={renameAccountAction}
            />
          </section>
          <section className="form-card" aria-labelledby="lock-title">
            <h2 id="lock-title">{account.lockedAt ? "Mở khóa" : "Khóa tài khoản"}</h2>
            {account.isAdmin ? (
              <p>Tài khoản quản trị không khóa được.</p>
            ) : (
              <>
                <p>
                  {account.lockedAt
                    ? `Khóa từ ${formatStudyDateTime(account.lockedAt)}. Mở khóa thì đăng nhập lại được ngay.`
                    : "Người này không vào được Reng cho tới khi bạn mở khóa. Lớp, bài nộp và điểm vẫn còn."}
                </p>
                <ConfirmActionButton
                  label={account.lockedAt ? "Mở khóa" : "Khóa tài khoản"}
                  subject={name}
                  title={account.lockedAt ? "Mở khóa tài khoản này?" : "Khóa tài khoản này?"}
                  description={
                    account.lockedAt
                      ? "Người này đăng nhập và học tiếp được như trước."
                      : "Nếu đang mở Reng, người này bị đưa ra ở lần chuyển trang tiếp theo."
                  }
                  confirmLabel={account.lockedAt ? "Mở khóa" : "Khóa"}
                  isDanger={!account.lockedAt}
                  action={setAccountLockAction.bind(null, id, name, !account.lockedAt)}
                />
              </>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
