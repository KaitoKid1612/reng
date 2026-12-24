"use client";

import { School } from "lucide-react";
import Link from "next/link";

import { ClassCodeForm } from "@/components/classroom/class-code-form";
import { HomeAgenda } from "@/components/classroom/home-agenda";
import { TeacherTodayPanel } from "@/components/teach/teacher-today";
import { buttonVariants } from "@/components/ui/button";
import { StudyStamp } from "@/components/ui/study-stamp";

import type { HomeData } from "@/lib/home-data";

interface DayDoneProps {
  hasStudiedToday: boolean;
}

// Someone with a class and nothing left to do: the day is closed with a stamp, not an empty page.
function DayDone({ hasStudiedToday }: DayDoneProps) {
  return (
    <section className="day-done" aria-labelledby="day-done-title">
      <StudyStamp />
      <div>
        <h2 id="day-done-title">
          {hasStudiedToday ? "Xong việc hôm nay rồi" : "Hôm nay không có bài phải nộp"}
        </h2>
        <p>
          {hasStudiedToday
            ? "Mai quay lại nhận dấu tiếp nhé. Còn sức thì làm thêm một lượt ngắn."
            : "Ôn vài thẻ hoặc làm lại câu đã sai để giữ nhịp học."}
        </p>
        <div className="button-row">
          <Link href="/mistakes" className={buttonVariants()}>
            Làm lại câu sai
          </Link>
          <Link href="/self-study" className={buttonVariants({ variant: "outline" })}>
            Tự học
          </Link>
        </div>
      </div>
    </section>
  );
}

function FirstClass() {
  return (
    <section className="feature-panel first-class" aria-labelledby="first-class-title">
      <span className="today-first-icon" aria-hidden="true">
        <School size={40} strokeWidth={1.5} />
      </span>
      <div>
        <h2 id="first-class-title">Vào lớp đầu tiên</h2>
        <p>Nhập mã giáo viên gửi. Bài học, bài tập và lịch của lớp sẽ hiện ở trang này.</p>
      </div>
      <ClassCodeForm inputId="first-class-code" />
    </section>
  );
}

interface HomeDayProps {
  home: HomeData;
}

/** What today holds: a teacher's classes, a learner's tasks, a finished day or a first class. */
export function HomeDay({ home }: HomeDayProps) {
  if (home.teaching) {
    return (
      <>
        <TeacherTodayPanel today={home.teaching} isOnHome />
        <HomeAgenda agenda={home.agenda} isLead={false} />
      </>
    );
  }
  if (home.agenda?.rows.length) {
    return <HomeAgenda agenda={home.agenda} isLead />;
  }
  // No agenda at all means it could not be read; the rest of the page still leads everywhere.
  if (!home.agenda) {
    return null;
  }
  return home.hasClass ? (
    <DayDone hasStudiedToday={home.streak?.hasStudiedToday ?? false} />
  ) : (
    <FirstClass />
  );
}
