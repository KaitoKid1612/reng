import Link from "next/link";

import {
  DirectoryCount,
  DirectoryFilters,
  DirectoryPager,
} from "@/components/admin/directory-controls";
import { ACCOUNT_KINDS, parseDirectoryQuery } from "@/lib/admin-directory";
import { requireAdmin } from "@/lib/server/admin";
import { listAdminAccounts } from "@/lib/server/admin-directory";
import { formatNearbyDateTime, formatStudyDay, toStudyDay } from "@/lib/study-days";

import type { AdminSearchParams } from "@/lib/admin-directory";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Tài khoản" };

const PATH = "/admin/accounts";

interface AdminAccountsPageProps {
  searchParams: Promise<AdminSearchParams>;
}

export default async function AdminAccountsPage({ searchParams }: AdminAccountsPageProps) {
  const admin = await requireAdmin(PATH);
  const query = parseDirectoryQuery(await searchParams, ACCOUNT_KINDS);
  const { rows, total } = await listAdminAccounts(admin.id, query);
  const now = new Date();
  return (
    <>
      <h1>Tài khoản</h1>
      <DirectoryFilters
        path={PATH}
        query={query}
        states={ACCOUNT_KINDS}
        searchLabel="Tìm tên hoặc email"
        stateLabel="Lọc tài khoản"
      />
      <DirectoryCount total={total} unit="tài khoản" />
      <ul className="item-list directory-list">
        {rows.map((item) => (
          <li key={item.id}>
            <div>
              <h2>
                <Link href={`${PATH}/${item.id}`}>
                  {item.full_name || item.email || "Chưa đặt tên"}
                </Link>{" "}
                {item.is_admin && <span className="status-badge status-attention">Quản trị</span>}{" "}
                {item.locked_at && <span className="status-badge status-wrong">Đang khóa</span>}
              </h2>
              <p className="item-meta">{item.email}</p>
              <p className="item-meta">
                {item.role === "teacher" ? "Giáo viên" : "Học viên"} · Tạo{" "}
                {formatStudyDay(toStudyDay(item.created_at))} ·{" "}
                {item.last_active_at
                  ? `Học gần nhất ${formatNearbyDateTime(item.last_active_at, now)}`
                  : "Chưa làm bài nào"}
              </p>
            </div>
            <dl className="directory-counts">
              <div>
                <dt>lớp đang học</dt>
                <dd>{item.class_count}</dd>
              </div>
              <div>
                <dt>lớp dạy</dt>
                <dd>{item.taught_count}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
      <DirectoryPager path={PATH} query={query} total={total} unit="tài khoản" />
    </>
  );
}
