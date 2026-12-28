import { ChevronDown, CircleHelp, GraduationCap, Presentation, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { ADMIN_SECTIONS } from "@/components/guide/admin-sections";
import { GUIDE_QUESTIONS } from "@/components/guide/guide-questions";
import { GuidePoints, GuideSectionCard, GuideText } from "@/components/guide/guide-section-card";
import { LEARNER_SECTIONS } from "@/components/guide/learner-sections";
import { TEACHER_SECTIONS } from "@/components/guide/teacher-sections";
import { PageTabPanel, PageTabs } from "@/components/ui/page-tabs";
import { isGoogleAuthEnabled } from "@/lib/server/supabase";

import type { LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import type { GuideSection } from "@/components/guide/guide-section-card";

const DESCRIPTION =
  "Hướng dẫn dùng Reng cho giáo viên và học viên: tạo bài từ mẫu, mở lớp, dạy qua Google Meet, giao bài, bài luyện hằng ngày và đề thi thử JLPT, vào lớp bằng mã, làm bài, ôn tập và tự học.";

export const metadata: Metadata = {
  title: "Hướng dẫn sử dụng",
  description: DESCRIPTION,
  alternates: { canonical: "/guide" },
  openGraph: { title: "Hướng dẫn sử dụng Reng", description: DESCRIPTION, url: "/guide" },
};

// Google sign-in shows only where the deployment enabled it, so the guide mentions it the same way.
const GOOGLE_SIGN_IN_NOTE =
  "Có tài khoản Google? Bấm **Đăng ký bằng Google** hoặc **Đăng nhập bằng Google** thay cho họ tên, email và mật khẩu.";
const GOOGLE_SIGN_IN_SECTIONS = new Set(["teacher-sign-up", "learner-join"]);

function withGoogleNote(sections: readonly GuideSection[]) {
  if (!isGoogleAuthEnabled()) {
    return sections;
  }
  return sections.map((section) =>
    GOOGLE_SIGN_IN_SECTIONS.has(section.id) ? { ...section, note: GOOGLE_SIGN_IN_NOTE } : section,
  );
}

interface RoleHeaderProps {
  id: string;
  title: string;
  Icon: LucideIcon;
  children: ReactNode;
}

function RoleHeader({ id, title, Icon, children }: RoleHeaderProps) {
  return (
    <div className="guide-role-head">
      <span className="guide-role-icon" aria-hidden="true">
        <Icon size={26} />
      </span>
      <div>
        <h2 id={id}>{title}</h2>
        <p className="inline-links">{children}</p>
      </div>
    </div>
  );
}

export default function GuidePage() {
  return (
    <article className="guide-page">
      <header className="guide-hero">
        <h1>Hướng dẫn sử dụng</h1>
      </header>
      <PageTabs
        label="Chọn phần hướng dẫn"
        tabs={[
          { id: "hoc-vien", label: "Học viên", count: LEARNER_SECTIONS.length },
          { id: "giao-vien", label: "Giáo viên", count: TEACHER_SECTIONS.length },
          { id: "cau-hoi", label: "Câu hỏi thường gặp", count: GUIDE_QUESTIONS.length },
          { id: "quan-tri", label: "Quản trị viên", count: ADMIN_SECTIONS.length },
        ]}
      >
        <PageTabPanel id="hoc-vien">
          <section className="guide-role" aria-labelledby="learner-title">
            <RoleHeader id="learner-title" title="Dành cho học viên" Icon={GraduationCap}>
              Bắt đầu ở <Link href="/join-class">Vào lớp</Link> với mã giáo viên gửi.
            </RoleHeader>
            {withGoogleNote(LEARNER_SECTIONS).map((section) => (
              <GuideSectionCard key={section.id} section={section} />
            ))}
          </section>
        </PageTabPanel>
        <PageTabPanel id="giao-vien">
          <section className="guide-role" aria-labelledby="teacher-title">
            <RoleHeader id="teacher-title" title="Dành cho giáo viên" Icon={Presentation}>
              Bắt đầu ở <Link href="/sign-up/teacher">Đăng ký giáo viên</Link>; nếu đã có tài khoản,
              vào <Link href="/teach">Giảng dạy</Link>.
            </RoleHeader>
            {withGoogleNote(TEACHER_SECTIONS).map((section) => (
              <GuideSectionCard key={section.id} section={section} />
            ))}
          </section>
        </PageTabPanel>
        <PageTabPanel id="cau-hoi">
          <section id="faq" className="guide-role" aria-labelledby="faq-title">
            <div className="guide-role-head">
              <span className="guide-role-icon" aria-hidden="true">
                <CircleHelp size={26} />
              </span>
              <div>
                <h2 id="faq-title">Câu hỏi thường gặp</h2>
              </div>
            </div>
            <div className="guide-questions">
              {GUIDE_QUESTIONS.map((item) => (
                <details key={item.question} className="guide-question">
                  <summary>
                    <span>{item.question}</span>
                    <ChevronDown size={18} aria-hidden="true" />
                  </summary>
                  <div className="guide-answer">
                    <p>
                      <GuideText text={item.answer} />
                    </p>
                    {item.points && <GuidePoints points={item.points} />}
                  </div>
                </details>
              ))}
            </div>
          </section>
        </PageTabPanel>
        <PageTabPanel id="quan-tri">
          <section className="guide-role" aria-labelledby="admin-title">
            <RoleHeader id="admin-title" title="Dành cho quản trị viên" Icon={ShieldCheck}>
              Bấm <strong>Quản trị</strong> trên thanh đầu trang.
            </RoleHeader>
            {ADMIN_SECTIONS.map((section) => (
              <GuideSectionCard key={section.id} section={section} />
            ))}
          </section>
        </PageTabPanel>
      </PageTabs>
    </article>
  );
}
