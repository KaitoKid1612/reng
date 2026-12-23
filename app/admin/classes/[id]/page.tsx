import Link from "next/link";

import {
  removeStudentAsAdminAction,
  renameClassAction,
  setClassActiveAction,
} from "@/app/actions/admin-directory";
import { AdminAssignmentList } from "@/components/admin/admin-assignment-list";
import { ConfirmActionButton } from "@/components/admin/confirm-action-button";
import {
  DirectoryCount,
  DirectoryFilters,
  DirectoryPager,
} from "@/components/admin/directory-controls";
import { RenameForm } from "@/components/admin/rename-form";
import { PagedList } from "@/components/ui/paged-list";
import { PageTabPanel, PageTabs } from "@/components/ui/page-tabs";
import { ASSIGNMENT_STATES, parseDirectoryQuery } from "@/lib/admin-directory";
import { requireAdmin } from "@/lib/server/admin";
import { getAdminClass, listAdminAssignments } from "@/lib/server/admin-directory";
import { loadOrNotFound, startRead } from "@/lib/server/pages";
import { formatStudyDay, toStudyDay } from "@/lib/study-days";

import type { AdminSearchParams } from "@/lib/admin-directory";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Chi tiết lớp" };

const MEMBERS_PER_PAGE = 10;

interface AdminClassPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<AdminSearchParams>;
}

export default async function AdminClassPage({ params, searchParams }: AdminClassPageProps) {
  const { id } = await params;
  const path = `/admin/classes/${id}`;
  const admin = await requireAdmin(path);
  const query = parseDirectoryQuery(await searchParams, ASSIGNMENT_STATES);
  const loadAssignments = startRead(listAdminAssignments(admin.id, query, id));
  const classRow = await loadOrNotFound(getAdminClass(id));
  const assignments = await loadAssignments;
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>
            {classRow.name}{" "}
            {!classRow.active && <span className="status-badge status-neutral">Đã lưu trữ</span>}
          </h1>
          <p>
            {classRow.self_study ? "Lớp tự học của " : "Giáo viên "}
            <Link href={`/admin/accounts/${classRow.teacher_id}`}>
              {classRow.teacher?.full_name || "chưa đặt tên"}
            </Link>
            , tạo ngày {formatStudyDay(toStudyDay(classRow.created_at))}
            {classRow.self_study ? "" : `, mã lớp ${classRow.join_code}`}
          </p>
        </div>
      </div>
      <PageTabs
        label="Các phần của lớp"
        tabs={[
          { id: "bai-tap", label: "Bài tập", count: assignments.total },
          { id: "hoc-vien", label: "Học viên", count: classRow.members.length },
          { id: "thong-tin", label: "Tên và trạng thái" },
        ]}
      >
        <PageTabPanel id="bai-tap">
          <h2 className="visually-hidden">Bài tập</h2>
          <DirectoryFilters
            path={path}
            query={query}
            states={ASSIGNMENT_STATES}
            searchLabel="Tìm tên bài tập"
            stateLabel="Lọc bài tập"
          />
          <DirectoryCount total={assignments.total} unit="bài tập" />
          <AdminAssignmentList now={new Date()} assignments={assignments.rows} showClass={false} />
          <DirectoryPager path={path} query={query} total={assignments.total} unit="bài tập" />
        </PageTabPanel>
        <PageTabPanel id="hoc-vien">
          <h2 className="visually-hidden">Học viên</h2>
          {classRow.members.length ? (
            <PagedList
              className="item-list directory-list"
              pageSize={MEMBERS_PER_PAGE}
              unit="học viên"
              searchLabel="Tìm tên hoặc email"
              items={classRow.members.map((member) => ({
                key: member.user_id,
                text: `${member.full_name} ${member.email}`,
                content: (
                  <>
                    <div>
                      <h3>
                        <Link href={`/admin/accounts/${member.user_id}`}>
                          {member.full_name || member.email || "Chưa đặt tên"}
                        </Link>
                      </h3>
                      <p className="item-meta">
                        {member.email}, vào lớp {formatStudyDay(toStudyDay(member.joined_at))}
                      </p>
                    </div>
                    {!classRow.self_study && (
                      <ConfirmActionButton
                        label="Đưa ra khỏi lớp"
                        subject={member.full_name || member.email}
                        title="Đưa ra khỏi lớp?"
                        description="Học viên không còn thấy lớp này. Bài nộp và điểm vẫn được giữ, và nhập lại mã lớp thì vào lại được."
                        confirmLabel="Đưa ra khỏi lớp"
                        isDanger
                        action={removeStudentAsAdminAction.bind(
                          null,
                          id,
                          member.user_id,
                          member.full_name || member.email,
                        )}
                      />
                    )}
                  </>
                ),
              }))}
            />
          ) : (
            <p className="muted">Lớp chưa có học viên.</p>
          )}
        </PageTabPanel>
        <PageTabPanel id="thong-tin">
          <section className="form-card" aria-labelledby="class-name-title">
            <h2 id="class-name-title">Tên lớp</h2>
            <RenameForm
              label="Tên học viên và giáo viên thấy"
              name={classRow.name}
              maxLength={120}
              fields={{ classId: id, active: classRow.active ? "1" : "0" }}
              action={renameClassAction}
            />
          </section>
          <section className="form-card" aria-labelledby="class-state-title">
            <h2 id="class-state-title">{classRow.active ? "Lưu trữ lớp" : "Mở lại lớp"}</h2>
            <p>
              {classRow.active
                ? "Lớp ngừng nhận bài và biến mất khỏi trang của học viên. Mọi dữ liệu được giữ và mở lại được."
                : "Học viên thấy lại lớp và làm tiếp bài còn hạn."}
            </p>
            <ConfirmActionButton
              label={classRow.active ? "Lưu trữ lớp" : "Mở lại lớp"}
              subject={classRow.name}
              title={classRow.active ? "Lưu trữ lớp này?" : "Mở lại lớp này?"}
              description={
                classRow.active
                  ? `${classRow.members.length} học viên sẽ không làm bài trong lớp này được cho tới khi bạn mở lại.`
                  : "Giáo viên và học viên dùng lại lớp như trước."
              }
              confirmLabel={classRow.active ? "Lưu trữ" : "Mở lại"}
              isDanger={classRow.active}
              action={setClassActiveAction.bind(null, id, classRow.name, !classRow.active)}
            />
          </section>
        </PageTabPanel>
      </PageTabs>
    </>
  );
}
