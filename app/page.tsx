import { ArrowRight, BookOpen, GraduationCap, LogIn } from "lucide-react";
import Link from "next/link";

import { HomeWelcome } from "@/components/classroom/home-welcome";
import { buttonVariants } from "@/components/ui/button";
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
const CLASS_STEPS = [
  { title: "Trước buổi học", body: "Đọc bài và xem slide giáo viên đã mở." },
  {
    title: "Trong buổi học",
    body: "Học qua Google Meet, tiếp tục đúng chỗ ở buổi sau.",
  },
  {
    title: "Sau buổi học",
    body: "Làm bài tự chấm, xem điểm theo lịch giáo viên đặt và ôn câu sai.",
  },
] as const;

const FEATURES = [
  {
    title: "Trình chiếu khi dạy",
    body: "Slide 16:9 để chia sẻ qua Google Meet, ghi chú riêng cho giáo viên và nhật ký từng buổi dạy.",
  },
  {
    title: "Bài tập tự chấm",
    body: "Trắc nghiệm, điền đáp án, sắp xếp, nghe hiểu. Học viên làm trên điện thoại và xem kết quả khi nộp hoặc sau hạn.",
  },
  {
    title: "Theo dõi và ôn lại",
    body: "Giáo viên thấy câu cả lớp sai nhiều; học viên có bài luyện hằng ngày, sổ lỗi và lịch ôn tập.",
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
              Một nơi để giáo viên mở lớp, dạy online và giao bài tập tự chấm. Học viên dễ dàng theo
              dõi bài học, luyện tập và ôn lại kiến thức.
            </p>
            <div className="button-row">
              <Link href="/join-class" className={buttonVariants()}>
                Vào lớp bằng mã <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/classes" className={buttonVariants({ variant: "outline" })}>
                Mở lớp của tôi
              </Link>
            </div>
            <p className="hero-note">
              <Link href="/self-study">Tự học miễn phí, chưa cần tài khoản</Link>
            </p>
            <p className="hero-note">Lần đầu vào lớp? Nhập mã hoặc mở link mời từ giáo viên.</p>
          </div>
          <div className="hero-paper">
            <p className="paper-caption">Một buổi học trên Reng</p>
            <ol className="class-steps">
              {CLASS_STEPS.map((step, index) => (
                <li key={step.title}>
                  <span className="class-step-number writing-square" aria-hidden="true">
                    {index + 1}
                  </span>
                  <div>
                    <p className="class-step-title">{step.title}</p>
                    <p>{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className="home-start" aria-labelledby="start-title">
          <h2 id="start-title">Bạn muốn bắt đầu từ đâu?</h2>
          <div className="learning-columns">
            <article>
              <h3>
                <LogIn aria-hidden="true" />
                Tôi có mã lớp
              </h3>
              <p>
                Nhập mã giáo viên gửi. Sau khi đăng nhập, bạn trở lại trang vào lớp với mã đã nhập.
              </p>
              <Link href="/join-class" className={buttonVariants({ variant: "outline" })}>
                Nhập mã lớp
              </Link>
            </article>
            <article>
              <h3>
                <GraduationCap aria-hidden="true" />
                Tôi muốn giảng dạy
              </h3>
              <p>
                Mở lớp riêng, soạn bài và slide, dạy qua Google Meet rồi giao bài tập tự chấm. Reng
                cho bạn biết ai đã nộp, ai cần nhắc.
              </p>
              <div className="button-row">
                <Link href="/for-teachers" className={buttonVariants({ variant: "outline" })}>
                  Tìm hiểu cách dạy trên Reng
                </Link>
                <Link href="/sign-up/teacher">Đăng ký giáo viên</Link>
              </div>
            </article>
            <article>
              <h3>
                <BookOpen aria-hidden="true" />
                Tôi muốn tự học
              </h3>
              <p>
                Đọc bài học công khai và luyện tập với công cụ của từng môn, chưa cần tài khoản.
              </p>
              <div className="button-row">
                <Link href="/self-study" className={buttonVariants({ variant: "outline" })}>
                  Xem các môn tự học
                </Link>
                <Link href="/lessons">Bài học công khai</Link>
              </div>
            </article>
          </div>
        </section>
        <section className="home-features" aria-labelledby="features-title">
          <h2 id="features-title">Mọi việc của lớp học, ở một nơi</h2>
          <div className="learning-columns">
            {FEATURES.map((feature) => (
              <article key={feature.title}>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
