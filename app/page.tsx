import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  LogIn,
  Medal,
  NotebookPen,
  Target,
} from "lucide-react";
import Link from "next/link";

import { ClassCodeForm } from "@/components/classroom/class-code-form";
import { HomePreview } from "@/components/classroom/home-preview";
import { HomeWelcome } from "@/components/classroom/home-welcome";
import { MeetingScene, PractiseScene, ReadingScene } from "@/components/classroom/lesson-scenes";
import { SampleMedals } from "@/components/progress/sample-medals";
import { buttonVariants } from "@/components/ui/button";
import { IconChip } from "@/components/ui/icon-chip";
import {
  absoluteUrl,
  serializeJsonLd,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/lib/site";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME} — ${SITE_TAGLINE}` },
  alternates: { canonical: "/" },
};

// A class on Reng in the order a lesson happens; nothing here assumes a subject.
const LESSON_STEPS = [
  {
    title: "Trước buổi học",
    body: "Giáo viên mở bài và slide. Học viên đọc trước, lật thẻ những gì còn mới.",
    Scene: ReadingScene,
  },
  {
    title: "Trong buổi học",
    body: "Trình chiếu slide qua Google Meet, ghi chú riêng cho giáo viên. Buổi sau mở lại đúng chỗ đang dạy.",
    Scene: MeetingScene,
  },
  {
    title: "Sau buổi học",
    body: "Làm bài tự chấm ngay trên điện thoại: trắc nghiệm, điền đáp án, sắp xếp, nghe hiểu. Giáo viên thấy câu cả lớp hay sai.",
    Scene: PractiseScene,
  },
] as const;

const DAILY_HABITS = [
  {
    icon: Target,
    tint: "indigo",
    title: "Mục tiêu trong ngày",
    body: "Chọn 10, 20, 40 hay 60 câu. Vòng tròn đầy là xong việc hôm nay.",
  },
  {
    icon: Medal,
    tint: "bell",
    title: "Chuỗi ngày và huy hiệu",
    body: "Ngày nào học, ngày đó có dấu đỏ. Học đều thì huy hiệu lên Bạc, Vàng rồi Kim cương.",
  },
  {
    icon: NotebookPen,
    tint: "leaf",
    title: "Sổ lỗi và lịch ôn",
    body: "Câu sai tự vào sổ, đến ngày cần ôn thì Reng nhắc.",
  },
] as const;

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: SITE_NAME,
        url: absoluteUrl("/"),
        description: SITE_DESCRIPTION,
      },
      { "@type": "WebSite", name: SITE_NAME, url: absoluteUrl("/"), inLanguage: "vi-VN" },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <HomeWelcome />
      {/* Visitors only: a signed-in browser hides it from the first paint (lib/account-hint.ts). */}
      <div className="home-guest">
        <section className="home-hero">
          <div className="hero-copy">
            <h1>
              Vào lớp,
              <br />
              <span>học mỗi ngày.</span>
            </h1>
            <p className="hero-description">
              Bài học, bài tập tự chấm và lịch ôn của lớp bạn ở cùng một chỗ. Mỗi ngày học một ít và
              thấy rõ mình tiến bộ.
            </p>
            <div className="button-row">
              <Link href="/join-class" className={buttonVariants()}>
                Vào lớp bằng mã <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/self-study" className={buttonVariants({ variant: "outline" })}>
                Tự học miễn phí, chưa cần tài khoản
              </Link>
            </div>
            <p className="hero-note">
              Đã có tài khoản? <Link href="/classes">Mở lớp của tôi</Link>
            </p>
          </div>
          <HomePreview />
        </section>
        <section className="home-section" aria-labelledby="start-title">
          <h2 id="start-title">Bạn muốn bắt đầu từ đâu?</h2>
          <div className="learning-columns home-start">
            <article>
              <IconChip icon={LogIn} />
              <h3>Tôi có mã lớp</h3>
              <p>Nhập mã giáo viên gửi, xem đúng lớp mình rồi vào.</p>
              <ClassCodeForm inputId="home-class-code" />
            </article>
            <article>
              <IconChip icon={BookOpen} tint="leaf" />
              <h3>Tôi muốn tự học</h3>
              <p>Đọc bài công khai, chơi và luyện tập theo từng môn, chưa cần tài khoản.</p>
              <div className="button-row">
                <Link href="/self-study" className={buttonVariants({ variant: "outline" })}>
                  Xem các môn tự học
                </Link>
                <Link href="/lessons">Bài học công khai</Link>
              </div>
            </article>
            <article>
              <IconChip icon={GraduationCap} tint="bell" />
              <h3>Tôi muốn giảng dạy</h3>
              <p>Mở lớp riêng, soạn slide, giao bài tự chấm và biết ai đã nộp, ai cần nhắc.</p>
              <div className="button-row">
                <Link href="/for-teachers" className={buttonVariants({ variant: "outline" })}>
                  Tìm hiểu cách dạy trên Reng
                </Link>
                <Link href="/sign-up/teacher">Đăng ký giáo viên</Link>
              </div>
            </article>
          </div>
        </section>
        <section className="home-section" aria-labelledby="lesson-title">
          <h2 id="lesson-title">Một buổi học trên Reng</h2>
          <ol className="learning-columns lesson-scenes">
            {LESSON_STEPS.map(({ title, body, Scene }) => (
              <li key={title}>
                <Scene />
                <h3>{title}</h3>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </section>
        <section className="home-section home-habits" aria-labelledby="habits-title">
          <div>
            <h2 id="habits-title">Mỗi ngày một ít, thấy mình tiến bộ</h2>
            <ul>
              {DAILY_HABITS.map((habit) => (
                <li key={habit.title}>
                  <IconChip icon={habit.icon} tint={habit.tint} />
                  <div>
                    <h3>{habit.title}</h3>
                    <p>{habit.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <SampleMedals />
        </section>
      </div>
    </>
  );
}
