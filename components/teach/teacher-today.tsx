import { CalendarCheck } from "lucide-react";
import Link from "next/link";

import { TodayRows } from "@/components/classroom/today-rows";
import { buttonVariants } from "@/components/ui/button";

import type { TeacherToday } from "@/lib/teacher-today";

interface TeacherTodayPanelProps {
  today: TeacherToday;
  // Set on the home page, where the class list is on another page.
  isOnHome?: boolean;
}

const NOTHING_TODAY = "Hôm nay không có buổi dạy, bài tập đến hạn hay bài nộp mới.";

// On the home page a free day is time to prepare, not an empty page.
function FreeDay() {
  return (
    <section className="day-done" aria-labelledby="teacher-today-title">
      <CalendarCheck size={56} strokeWidth={1.5} aria-hidden="true" />
      <div>
        <h2 id="teacher-today-title">Hôm nay chưa có việc phải làm</h2>
        <p>{NOTHING_TODAY} Bạn có thể soạn trước bài tới hoặc giao một bài luyện cho lớp.</p>
        <div className="button-row">
          <Link href="/teach/lessons/new" className={buttonVariants()}>
            Soạn bài mới
          </Link>
          <Link href="/teach" className={buttonVariants({ variant: "outline" })}>
            Mở trang Giảng dạy
          </Link>
        </div>
      </div>
    </section>
  );
}

export function TeacherTodayPanel({ today, isOnHome = false }: TeacherTodayPanelProps) {
  if (isOnHome && today.rows.length === 0) {
    return <FreeDay />;
  }
  return (
    <section className="today-plan" aria-labelledby="teacher-today-title">
      <h2 id="teacher-today-title">Hôm nay dạy gì</h2>
      {today.rows.length ? (
        <TodayRows rows={today.rows} />
      ) : (
        <p className="muted">{NOTHING_TODAY}</p>
      )}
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
