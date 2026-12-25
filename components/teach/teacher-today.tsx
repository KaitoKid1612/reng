import { CalendarCheck } from "lucide-react";
import Link from "next/link";

import { TodayRows } from "@/components/classroom/today-rows";
import { buttonVariants } from "@/components/ui/button";
import { DayPanel } from "@/components/ui/day-panel";

import type { TeacherToday } from "@/lib/teacher-today";

interface TeacherTodayPanelProps {
  today: TeacherToday;
  // Set on the home page, where the class list is on another page.
  isOnHome?: boolean;
  // Where to assign work on a free day, on the teaching page.
  assignPath?: string;
}

const NOTHING_TODAY = "Hôm nay không có buổi dạy, bài tập đến hạn hay bài nộp mới.";

// A free day is time to prepare, not an empty page.
function FreeDay({ assignPath }: { assignPath?: string }) {
  return (
    <DayPanel
      titleId="teacher-today-title"
      title="Hôm nay chưa có việc phải làm"
      picture={<CalendarCheck size={56} strokeWidth={1.5} aria-hidden="true" />}
      text={`${NOTHING_TODAY} Bạn có thể soạn trước bài tới hoặc giao một bài luyện cho lớp.`}
      actions={
        <>
          <Link href="/teach/lessons/new" className={buttonVariants()}>
            Soạn bài mới
          </Link>
          <Link href={assignPath ?? "/teach"} className={buttonVariants({ variant: "outline" })}>
            {assignPath ? "Giao bài cho lớp" : "Mở trang Giảng dạy"}
          </Link>
        </>
      }
    />
  );
}

export function TeacherTodayPanel({ today, isOnHome = false, assignPath }: TeacherTodayPanelProps) {
  if (today.rows.length === 0) {
    return <FreeDay assignPath={assignPath} />;
  }
  return (
    <section className="today-plan" aria-labelledby="teacher-today-title">
      <h2 id="teacher-today-title">Hôm nay dạy gì</h2>
      <TodayRows rows={today.rows} />
      {today.moreCount > 0 && !isOnHome && (
        <p className="small today-more">
          Còn {today.moreCount} mục khác; xem từng lớp ở danh sách bên dưới.
        </p>
      )}
      {isOnHome && (
        <p className="small today-more">
          <Link href="/teach">
            {today.moreCount > 0
              ? `Xem thêm ${today.moreCount} mục ở trang Giảng dạy`
              : "Mở trang Giảng dạy"}
          </Link>
        </p>
      )}
    </section>
  );
}
