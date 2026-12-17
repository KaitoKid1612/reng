import { PagedList } from "@/components/ui/paged-list";
import { describeAuditAction } from "@/lib/admin-labels";
import { listRecentActivity, requireAdmin } from "@/lib/server/admin";
import { formatStudyDateTime } from "@/lib/study-days";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Nhật ký hoạt động" };

const RECENT_EVENTS = 100;
const EVENTS_PER_PAGE = 12;

export default async function AdminActivityPage() {
  await requireAdmin("/admin/activity");
  const events = await listRecentActivity(RECENT_EVENTS);
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Nhật ký hoạt động</h1>
          <p>{RECENT_EVENTS} thao tác gần nhất của giáo viên và quản trị viên.</p>
        </div>
      </div>
      {events.length ? (
        <PagedList
          className="item-list admin-activity"
          pageSize={EVENTS_PER_PAGE}
          unit="thao tác"
          searchLabel="Tìm người, thao tác hoặc tên"
          items={events.map((event) => {
            const action = describeAuditAction(event.action);
            return {
              key: event.id,
              text: `${action} ${event.actorName} ${event.resourceName}`,
              content: (
                <>
                  <div>
                    <p>{action}</p>
                    {event.resourceName && <p className="item-meta">{event.resourceName}</p>}
                  </div>
                  <p className="item-meta">
                    {event.actorName || "Không rõ người làm"},{" "}
                    {formatStudyDateTime(event.createdAt)}
                  </p>
                </>
              ),
            };
          })}
        />
      ) : (
        <p>Chưa có hoạt động nào.</p>
      )}
    </>
  );
}
