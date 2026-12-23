import { AdminAssignmentList } from "@/components/admin/admin-assignment-list";
import {
  DirectoryCount,
  DirectoryFilters,
  DirectoryPager,
} from "@/components/admin/directory-controls";
import { ASSIGNMENT_STATES, parseDirectoryQuery } from "@/lib/admin-directory";
import { requireAdmin } from "@/lib/server/admin";
import { listAdminAssignments } from "@/lib/server/admin-directory";

import type { AdminSearchParams } from "@/lib/admin-directory";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Bài tập" };

const PATH = "/admin/assignments";

interface AdminAssignmentsPageProps {
  searchParams: Promise<AdminSearchParams>;
}

export default async function AdminAssignmentsPage({ searchParams }: AdminAssignmentsPageProps) {
  const admin = await requireAdmin(PATH);
  const query = parseDirectoryQuery(await searchParams, ASSIGNMENT_STATES);
  const { rows, total } = await listAdminAssignments(admin.id, query);
  return (
    <>
      <h1>Bài tập</h1>
      <DirectoryFilters
        path={PATH}
        query={query}
        states={ASSIGNMENT_STATES}
        searchLabel="Tìm tên bài, lớp hoặc giáo viên"
        stateLabel="Lọc bài tập"
      />
      <DirectoryCount total={total} unit="bài tập" />
      <h2 className="visually-hidden">Danh sách bài tập</h2>
      <AdminAssignmentList now={new Date()} assignments={rows} showClass />
      <DirectoryPager path={PATH} query={query} total={total} unit="bài tập" />
    </>
  );
}
