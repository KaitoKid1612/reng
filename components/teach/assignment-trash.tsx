import { RestoreAssignmentButton } from "@/components/teach/restore-assignment-button";
import { PagedList } from "@/components/ui/paged-list";
import { formatStudyDateTime } from "@/lib/study-days";

import type { TrashedAssignment } from "@/lib/server/assignment-management";

const TRASH_PER_PAGE = 6;

interface AssignmentTrashProps {
  items: readonly TrashedAssignment[];
}

/** Deleted assignments of the class, folded below the list; nothing shows while it is empty. */
export function AssignmentTrash({ items }: AssignmentTrashProps) {
  if (!items.length) {
    return null;
  }
  return (
    <details className="trash">
      <summary>Thùng rác ({items.length})</summary>
      <p className="small muted">Khôi phục thì bài nộp, điểm và câu sai trở lại như cũ.</p>
      <PagedList
        pageSize={TRASH_PER_PAGE}
        unit="bài"
        searchLabel="Tìm trong thùng rác"
        items={items.map((item) => ({
          key: item.id,
          text: item.title,
          content: (
            <>
              <div>
                <h3>{item.title}</h3>
                <p className="item-meta">Xóa lúc {formatStudyDateTime(item.deletedAt)}</p>
              </div>
              <RestoreAssignmentButton assignmentId={item.id} title={item.title} />
            </>
          ),
        }))}
      />
    </details>
  );
}
