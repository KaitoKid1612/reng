"use client";

import { CalendarCheck, School } from "lucide-react";
import Link from "next/link";

import { ClassCodeForm } from "@/components/classroom/class-code-form";
import { HomeAgenda } from "@/components/classroom/home-agenda";
import { HomeUnread } from "@/components/classroom/home-unread";
import { NewKanjiLink } from "@/components/kanji/new-kanji-link";
import { TeacherTodayPanel } from "@/components/teach/teacher-today";
import { buttonVariants } from "@/components/ui/button";
import { DayPanel } from "@/components/ui/day-panel";
import { StudyStamp } from "@/components/ui/study-stamp";

import type { HomeData } from "@/lib/home-data";
import type { KanjiLevel } from "@/lib/kanji-levels";

interface DayDoneProps {
  hasStudiedToday: boolean;
  // Null for a learner of Chinese only, whose new cards come from the class's lessons.
  kanjiLevel: KanjiLevel | null;
}

const NEW_CARDS_TEXT = {
  kanji: {
    done: "Mai quay lại nhận dấu tiếp nhé. Còn sức thì học thêm vài chữ, hoặc chơi một ván ở dưới.",
    open: "Học một lượt chữ mới là có dấu hôm nay.",
  },
  words: {
    done: "Mai quay lại nhận dấu tiếp nhé. Còn sức thì lật thêm vài thẻ từ vựng của lớp.",
    open: "Lật vài thẻ flashcard trong bài của lớp là có dấu hôm nay.",
  },
} as const;

// Someone with a class and nothing left to do. The red flower is given for study, so a day still
// without any shows a calendar and the way to earn it: with no homework and no card due, only new
// cards keep the streak.
function DayDone({ hasStudiedToday, kanjiLevel }: DayDoneProps) {
  const text = NEW_CARDS_TEXT[kanjiLevel ? "kanji" : "words"];
  return (
    <DayPanel
      titleId="day-done-title"
      title={hasStudiedToday ? "Xong việc hôm nay rồi" : "Hôm nay không có bài phải nộp"}
      picture={
        hasStudiedToday ? (
          <StudyStamp />
        ) : (
          <CalendarCheck size={56} strokeWidth={1.5} aria-hidden="true" />
        )
      }
      text={hasStudiedToday ? text.done : text.open}
      actions={
        <>
          {kanjiLevel ? (
            <NewKanjiLink defaultLevel={kanjiLevel} />
          ) : (
            <Link href="/classes" className={buttonVariants()}>
              Mở bài của lớp
            </Link>
          )}
          <Link href="/mistakes" className={buttonVariants({ variant: "outline" })}>
            Xem lại câu sai
          </Link>
        </>
      }
    />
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
  isTeacher: boolean;
  onRetry: () => void;
}

/** What today holds: a teacher's classes, a learner's tasks, a finished day or a first class. */
export function HomeDay({ home, isTeacher, onRetry }: HomeDayProps) {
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
  // No agenda at all means it could not be read.
  if (!home.agenda) {
    return (
      <HomeUnread
        title="Chưa tải được việc hôm nay"
        text={
          isTeacher
            ? "Kiểm tra mạng rồi thử lại nhé. Lớp và bài của bạn vẫn ở trang Giảng dạy."
            : "Kiểm tra mạng rồi thử lại nhé. Bài cần nộp vẫn nằm ở Lớp của tôi."
        }
        onRetry={onRetry}
      >
        <Link
          href={isTeacher ? "/teach" : "/classes"}
          className={buttonVariants({ variant: "outline" })}
        >
          {isTeacher ? "Mở trang Giảng dạy" : "Mở Lớp của tôi"}
        </Link>
      </HomeUnread>
    );
  }
  return home.hasClass ? (
    <DayDone
      hasStudiedToday={home.streak?.hasStudiedToday ?? false}
      kanjiLevel={home.kanjiLevel ?? null}
    />
  ) : (
    <FirstClass />
  );
}
