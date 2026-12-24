import {
  ChartColumn,
  ClipboardCheck,
  LayoutTemplate,
  Presentation,
  School,
  Share2,
} from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { IconChip } from "@/components/ui/icon-chip";
import { hasPublicLessons } from "@/lib/lesson-repository";
import { absoluteUrl, serializeJsonLd, SITE_NAME } from "@/lib/site";

import type { Metadata } from "next";

const TITLE = "Mở lớp dạy online cho học viên Việt Nam";
const DESCRIPTION =
  "Mở lớp riêng, soạn slide theo mẫu, dạy qua Google Meet, giao bài tập tự chấm và theo dõi tiến độ từng học viên.";

// Rebuilt at most hourly, and right away when a teacher changes who can read a lesson, so the
// sample button never leads to an empty catalog.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/for-teachers" },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/for-teachers" },
};

const FEATURES = [
  {
    icon: School,
    tint: "indigo",
    title: "Lớp học riêng",
    body: "Mã lớp và link mời cho từng lớp, giới hạn sĩ số khi cần. Link Google Meet chỉ học viên trong lớp nhìn thấy.",
  },
  {
    icon: LayoutTemplate,
    tint: "plum",
    title: "Soạn bài theo mẫu",
    body: "Bắt đầu từ bài mẫu hoặc khung có sẵn, sửa theo lớp rồi xuất bản. Một bài dùng cho trình chiếu, trang đọc và bài tập.",
  },
  {
    icon: Presentation,
    tint: "bell",
    title: "Trình chiếu khi dạy",
    body: "Slide 16:9 để chia sẻ tab qua Google Meet, cửa sổ riêng có ghi chú của giáo viên, và bản in PDF.",
  },
  {
    icon: ClipboardCheck,
    tint: "leaf",
    title: "Bài tập tự chấm",
    body: "Trắc nghiệm, điền đáp án, sắp xếp câu, nghe, chính tả và đọc hiểu. Bạn duyệt đáp án trước khi giao; chấm xong vẫn nhận thêm được đáp án đúng.",
  },
  {
    icon: ChartColumn,
    tint: "indigo",
    title: "Theo dõi và nhắc học",
    body: "Điểm theo lớp, câu cả lớp hay sai, ai chưa nộp, điểm danh từng buổi. Bài luyện hằng ngày tự giao, tin nhắn giao bài soạn sẵn để dán vào Zalo hay Messenger.",
  },
  {
    icon: Share2,
    tint: "plum",
    title: "Chia sẻ với đồng nghiệp",
    body: "Đưa đúng một phiên bản bài cho đồng nghiệp xem hoặc sao chép; ghi chú riêng và dữ liệu lớp không đi kèm.",
  },
] as const;

// Classes, slides, assignments and reports are shared by every subject; authoring and grading
// are built per subject, so the page says which subjects have them today.
const SUBJECTS = [
  {
    title: "Tiếng Nhật",
    body: "Bài mẫu tự biên soạn theo trình tự Minna no Nihongo để sửa theo lớp; học viên gõ romaji, hệ thống đổi sang kana. Đề thi thử JLPT N5–N3 có tính giờ, điểm từng phần và điểm ước tính thang 180.",
  },
  {
    title: "Tiếng Trung",
    body: "Soạn từ bảng chữ Hán – pinyin – nghĩa Việt và dựng slide tự động; chấm pinyin đúng thanh điệu, phân biệt giản thể và phồn thể.",
  },
];

const STEPS = [
  {
    title: "Tạo tài khoản",
    body: "Nếu Reng gửi thư xác nhận, mở thư và bấm link trong thư.",
  },
  {
    title: "Gửi yêu cầu giảng dạy",
    body: "Trong giai đoạn thử nghiệm, quản trị viên mở quyền cho từng giáo viên.",
  },
  {
    title: "Tạo lớp và bài đầu tiên",
    body: "Dán link Google Meet, soạn bài theo mẫu, xuất bản rồi đưa bài vào lớp.",
  },
  {
    title: "Mời học viên",
    body: "Gửi link mời, trình chiếu khi dạy và giao bài tập sau buổi học.",
  },
];

const QUESTIONS = [
  {
    question: "Reng có thay thế Google Meet không?",
    answer:
      "Không. Bạn dạy video bằng Google Meet như thường lệ; Reng lưu link Meet của lớp và cung cấp slide, bài tập, chấm điểm và tiến độ học viên.",
  },
  {
    question: "Học viên cần cài ứng dụng không?",
    answer:
      "Không cần. Học viên dùng trình duyệt trên điện thoại hoặc máy tính, tạo tài khoản rồi mở link mời hoặc nhập mã lớp bạn gửi.",
  },
  {
    question: "Bài giảng của tôi có bị công khai không?",
    answer:
      "Không. Bài mới chỉ bạn và lớp được giao xem được. Công khai trên website hoặc chia sẻ cho đồng nghiệp là thao tác riêng do bạn chọn.",
  },
  {
    question: "Reng dạy được những môn nào?",
    answer:
      "Hiện có công cụ soạn bài và chấm điểm cho tiếng Nhật và tiếng Trung. Lớp học, trình chiếu, giao bài và theo dõi tiến độ được làm chung để bổ sung môn khác về sau.",
  },
];

// Without a public lesson to open, the guide shows how teaching works instead of an empty list.
async function loadHasSamples() {
  try {
    return await hasPublicLessons();
  } catch {
    return false;
  }
}

export default async function ForTeachersPage() {
  const hasSamples = await loadHasSamples();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: TITLE,
        description: DESCRIPTION,
        url: absoluteUrl("/for-teachers"),
        inLanguage: "vi-VN",
        isPartOf: { "@type": "WebSite", name: SITE_NAME, url: absoluteUrl("/") },
      },
      {
        "@type": "FAQPage",
        mainEntity: QUESTIONS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer },
        })),
      },
    ],
  };
  return (
    <article className="landing-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <section className="landing-hero">
        <div>
          <h1>{TITLE}</h1>
          <p className="hero-description">
            Reng gom lớp học, slide, bài tập và tiến độ vào một nơi để bạn tập trung vào giờ dạy qua
            Google Meet. Bắt đầu từ bài mẫu hoặc tự soạn, rồi trình chiếu, giao bài và xem kết quả
            từng học viên.
          </p>
          <div className="button-row">
            <Link href="/sign-up/teacher" className={buttonVariants()}>
              Đăng ký giáo viên
            </Link>
            {hasSamples ? (
              <Link href="/lessons" className={buttonVariants({ variant: "outline" })}>
                Xem bài học mẫu
              </Link>
            ) : (
              <Link href="/guide#teacher-title" className={buttonVariants({ variant: "outline" })}>
                Xem hướng dẫn cho giáo viên
              </Link>
            )}
          </div>
        </div>
        <div className="hero-paper">
          <h2 id="steps-title" className="paper-caption">
            Bắt đầu trong bốn bước
          </h2>
          <ol className="class-steps">
            {STEPS.map((step, index) => (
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
      <section className="landing-section" aria-labelledby="features-title">
        <h2 id="features-title">Bạn làm được gì trên Reng</h2>
        <div className="landing-features">
          {FEATURES.map((feature) => (
            <article key={feature.title}>
              <IconChip icon={feature.icon} tint={feature.tint} />
              <h3>{feature.title}</h3>
              <p>{feature.body}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="landing-section" aria-labelledby="subjects-title">
        <h2 id="subjects-title">Môn học hiện có</h2>
        <p className="muted">
          Lớp học, trình chiếu, giao bài và theo dõi tiến độ dùng chung; công cụ soạn bài và chấm
          điểm làm riêng cho từng môn.
        </p>
        <div className="landing-features">
          {SUBJECTS.map((subject) => (
            <article key={subject.title}>
              <h3>{subject.title}</h3>
              <p>{subject.body}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="landing-section" aria-labelledby="faq-title">
        <h2 id="faq-title">Câu hỏi thường gặp</h2>
        <dl className="landing-faq">
          {QUESTIONS.map((item) => (
            <div key={item.question}>
              <dt>{item.question}</dt>
              <dd>{item.answer}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="feature-panel landing-cta" aria-labelledby="cta-title">
        <div>
          <h2 id="cta-title">Sẵn sàng mở lớp đầu tiên?</h2>
          <p>Tạo tài khoản, gửi yêu cầu giảng dạy và bắt đầu soạn bài sau khi được mở quyền.</p>
        </div>
        <Link href="/sign-up/teacher" className={buttonVariants()}>
          Đăng ký giáo viên
        </Link>
      </section>
    </article>
  );
}
