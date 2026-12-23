import Link from "next/link";

import {
  DirectoryCount,
  DirectoryFilters,
  DirectoryPager,
} from "@/components/admin/directory-controls";
import { CLASS_STATES, parseDirectoryQuery } from "@/lib/admin-directory";
import { requireAdmin } from "@/lib/server/admin";
import { listAdminClasses } from "@/lib/server/admin-directory";
import { formatNearbyDateTime } from "@/lib/study-days";

import type { AdminSearchParams } from "@/lib/admin-directory";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Lớp học" };

const PATH = "/admin/classes";

interface AdminClassesPageProps {
  searchParams: Promise<AdminSearchParams>;
}

export default async function AdminClassesPage({ searchParams }: AdminClassesPageProps) {
  const admin = await requireAdmin(PATH);
  const query = parseDirectoryQuery(await searchParams, CLASS_STATES);
  const { rows, total } = await listAdminClasses(admin.id, query);
  const now = new Date();
  return (
    <>
      <h1>Lớp học</h1>
      <DirectoryFilters
        path={PATH}
        query={query}
        states={CLASS_STATES}
        searchLabel="Tìm tên lớp, giáo viên hoặc mã lớp"
        stateLabel="Lọc lớp"
      />
      <DirectoryCount total={total} unit="lớp" />
      <ul className="item-list directory-list">
        {rows.map((item) => (
          <li key={item.id}>
            <div>
              <h2>
                <Link href={`${PATH}/${item.id}`}>{item.name}</Link>
                {!item.active && (
                  <>
                    {" "}
                    <span className="status-badge status-neutral">Đã lưu trữ</span>
                  </>
                )}
              </h2>
              <p className="item-meta">
                {item.self_study ? "Lớp tự học của" : "Giáo viên"}{" "}
                {item.teacher_name || "chưa đặt tên"}
              </p>
              <p className="item-meta">
                {item.last_submitted_at
                  ? `Bài nộp gần nhất ${formatNearbyDateTime(item.last_submitted_at, now)}`
                  : "Chưa có bài nộp"}
              </p>
            </div>
            <dl className="directory-counts">
              <div>
                <dt>học viên</dt>
                <dd>{item.member_count}</dd>
              </div>
              <div>
                <dt>bài học</dt>
                <dd>{item.lesson_count}</dd>
              </div>
              <div>
                <dt>bài tập</dt>
                <dd>{item.assignment_count}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
      <DirectoryPager path={PATH} query={query} total={total} unit="lớp" />
    </>
  );
}
